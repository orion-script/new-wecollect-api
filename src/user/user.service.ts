import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePasswordDto } from './dto/user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getUserProfile(email: string, id: string) {
    this.logger.log(`Fetching user profile: email=${email}, id=${id}`);

    // 1. Try to find in api.administrators first
    const admins: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        organization_id AS "organizationId", 
        first_name AS "firstName", 
        last_name AS "lastName",
        email, 
        phone, 
        avatar, 
        role, 
        permissions, 
        is_active AS "isActive", 
        is_verified AS "isVerified"
      FROM api.administrators
      WHERE (email = $1 OR id::text = $2) AND deleted_at IS NULL
      LIMIT 1;
    `, email.toLowerCase(), id);

    if (admins && admins.length > 0) {
      const admin = admins[0];
      return {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        name: `${admin.firstName} ${admin.lastName}`,
        phone: admin.phone,
        avatar: admin.avatar,
        role: admin.role,
        permissions: admin.permissions,
        isActive: admin.isActive,
        isVerified: admin.isVerified,
        organizationId: admin.organizationId,
      };
    }

    // 2. Fallback to public.User table
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: email.toLowerCase() },
          { id: id }
        ]
      }
    });

    if (user) {
      const names = user.name.split(' ');
      const firstName = names[0] || user.name;
      const lastName = names.slice(1).join(' ') || '';

      return {
        id: user.id,
        email: user.email,
        firstName,
        lastName,
        name: user.name,
        phone: null,
        avatar: null,
        role: 'ADMIN',
        permissions: null,
        isActive: !user.blocked,
        isVerified: user.isVerified,
        organizationId: user.organizationId,
      };
    }

    throw new NotFoundException('User profile not found');
  }

  async getNotifications(userId: string, orgId: string) {
    this.logger.log(`Fetching notifications: userId=${userId}, orgId=${orgId}`);

    const notifications: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        title, 
        body, 
        type, 
        channel, 
        status, 
        priority,
        created_at AS "createdAt", 
        read_at AS "readAt", 
        sent_at AS "sentAt"
      FROM api.notifications
      WHERE (administrator_id::text = $1 OR organization_id::text = $2)
      ORDER BY created_at DESC
      LIMIT 50;
    `, userId, orgId);

    return notifications;
  }

  async changePassword(userId: string, email: string, dto: ChangePasswordDto) {
    this.logger.log(`Updating password: email=${email}, userId=${userId}`);

    // 1. Try to find in api.administrators first
    const admins: any = await this.prisma.$queryRawUnsafe(`
      SELECT id, password_hash
      FROM api.administrators
      WHERE (email = $1 OR id::text = $2) AND deleted_at IS NULL
      LIMIT 1;
    `, email.toLowerCase(), userId);

    if (admins && admins.length > 0) {
      const admin = admins[0];
      const isPasswordValid = await bcrypt.compare(dto.oldPassword, admin.password_hash);
      if (!isPasswordValid) {
        throw new BadRequestException('Incorrect old password');
      }

      const hashedNewPassword = await bcrypt.hash(dto.newPassword, 10);
      await this.prisma.$queryRawUnsafe(`
        UPDATE api.administrators
        SET password_hash = $1, updated_at = NOW()
        WHERE id = $2;
      `, hashedNewPassword, admin.id);

      return { success: true, message: 'Password updated successfully' };
    }

    // 2. Fallback to public.User
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: email.toLowerCase() },
          { id: userId }
        ]
      }
    });

    if (user) {
      const isPasswordValid = await bcrypt.compare(dto.oldPassword, user.password);
      if (!isPasswordValid) {
        throw new BadRequestException('Incorrect old password');
      }

      const hashedNewPassword = await bcrypt.hash(dto.newPassword, 10);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { password: hashedNewPassword },
      });

      return { success: true, message: 'Password updated successfully' };
    }

    throw new NotFoundException('User account not found');
  }
}
