import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import {
  LoginDto,
  SignupDto,
  ForgotPasswordDto,
  VerifyDto,
  ResetPasswordDto,
  LoginResponseDto,
  SignupResponseDto,
  ForgotPasswordResponseDto,
  VerifyResponseDto,
  ResetPasswordResponseDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.blocked) {
      throw new UnauthorizedException('Your account has been blocked. Please contact support.');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      name: user.name,
      orgId: user.organizationId,
    });

    return {
      success: true,
      message: 'Login successful',
      token,
      isVerified: user.isVerified,
    };
  }

  async signup(dto: SignupDto): Promise<SignupResponseDto> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new BadRequestException('Email address is already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const verificationToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP

    // Create Organization and User inside a transaction
    const user = await this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: dto.organizationName || `${dto.name}'s Organization`,
          type: dto.type || 'individual',
          gotPersonalAgents: dto.gotPersonalAgents,
        },
      });

      return tx.user.create({
        data: {
          name: dto.name,
          email: dto.email.toLowerCase(),
          password: hashedPassword,
          isVerified: false,
          verificationToken,
          organizationId: org.id,
        },
      });
    });

    this.logger.log(`User created. Verification OTP for ${user.email} is: ${verificationToken}`);

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      name: user.name,
      orgId: user.organizationId,
    });

    return {
      success: true,
      message: 'Registration successful. Please verify your email using the code sent.',
      token,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<ForgotPasswordResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new BadRequestException('No account found with this email address');
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiresAt,
      },
    });

    this.logger.log(`Password reset OTP for ${user.email} is: ${resetToken}`);

    // In development, we return the token in the response so the frontend/tester can easily retrieve it
    return {
      success: true,
      message: 'Password reset code sent to your email',
      token: resetToken,
    };
  }

  async verifyToken(dto: VerifyDto): Promise<VerifyResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (dto.isEmailVerification) {
      if (!user.verificationToken || user.verificationToken !== dto.token) {
        throw new BadRequestException('Invalid verification code');
      }

      const updatedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          verificationToken: null,
        },
      });

      const token = this.jwtService.sign({
        sub: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        orgId: updatedUser.organizationId,
      });

      return {
        success: true,
        message: 'Email verified successfully',
        token,
        isVerified: true,
      };
    } else {
      // Password reset verification
      if (
        !user.resetToken ||
        user.resetToken !== dto.token ||
        !user.resetTokenExpiresAt ||
        user.resetTokenExpiresAt.getTime() < Date.now()
      ) {
        throw new BadRequestException('Invalid or expired password reset code');
      }

      // Generate a temporary JWT reset token that reset-password endpoint can verify
      const token = this.jwtService.sign(
        {
          sub: user.id,
          email: user.email,
          purpose: 'password_reset',
        },
        { expiresIn: '5m' }, // 5 minutes expiration for password reset JWT
      );

      // Reset the OTP in the DB to prevent reuse
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken: null,
          resetTokenExpiresAt: null,
        },
      });

      return {
        success: true,
        message: 'Code verified successfully. You may now reset your password.',
        token,
        isVerified: user.isVerified,
      };
    }
  }

  async resetPassword(dto: ResetPasswordDto): Promise<ResetPasswordResponseDto> {
    try {
      const payload = this.jwtService.verify(dto.token);

      if (payload.purpose !== 'password_reset') {
        throw new BadRequestException('Invalid token purpose');
      }

      const userId = payload.sub;
      const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
        },
      });

      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (e: any) {
      this.logger.error(`Reset password failed: ${e.message}`);
      throw new BadRequestException('Reset session expired or token is invalid. Please start over.');
    }
  }
}
