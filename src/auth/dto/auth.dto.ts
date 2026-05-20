import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, IsBoolean, IsOptional, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123', description: 'The password of the user' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}

export class SignupDto {
  @ApiProperty({ example: 'John Doe', description: 'The full name of the user' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123', description: 'The password of the user' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: 'Acme Corp', description: 'The name of the organization' })
  @IsString()
  @IsOptional()
  organizationName?: string;

  @ApiPropertyOptional({ example: 'company', enum: ['company', 'individual'], description: 'The type of organization' })
  @IsString()
  @IsOptional()
  type?: 'company' | 'individual';

  @ApiProperty({ example: false, description: 'Whether the organization has their own personal agents' })
  @IsBoolean()
  @IsNotEmpty()
  gotPersonalAgents: boolean;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class VerifyDto {
  @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '123456', description: 'Verification OTP / Token' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: true, description: 'True if email verification, false for password reset' })
  @IsBoolean()
  @IsNotEmpty()
  isEmailVerification: boolean;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'newpassword123', description: 'The new password of the user' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword: string;

  @ApiProperty({ example: 'token_string', description: 'The reset token' })
  @IsString()
  @IsNotEmpty()
  token: string;
}

// Response DTOs for Swagger Documentation

export class LoginResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Login successful' })
  message: string;

  @ApiProperty({ example: 'eyJhbGciOi...', nullable: true })
  token: string | null;

  @ApiProperty({ example: true, nullable: true })
  isVerified: boolean | null;
}

export class SignupResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Signup successful' })
  message: string;

  @ApiProperty({ example: 'eyJhbGciOi...', nullable: true })
  token: string | null;
}

export class ForgotPasswordResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Verification code sent to email' })
  message: string;

  @ApiProperty({ example: 'verify_token_xyz', nullable: true })
  token: string | null;
}

export class VerifyResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Token verified successfully' })
  message: string;

  @ApiProperty({ example: 'reset_token_xyz', nullable: true })
  token: string | null;

  @ApiProperty({ example: true, nullable: true })
  isVerified: boolean | null;
}

export class ResetPasswordResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Password reset successful' })
  message: string;
}

export class LogoutResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Successfully logged out' })
  message: string;
}
