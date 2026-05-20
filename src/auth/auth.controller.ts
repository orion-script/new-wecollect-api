import { Controller, Post, Delete, Body, HttpCode, Req, Headers, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiHeader } from '@nestjs/swagger';
import { AuthService } from './auth.service';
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
  LogoutResponseDto,
} from './dto/auth.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'User login', description: 'Authenticates a user with email and password' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login result details', type: LoginResponseDto })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(dto);
  }

  @Post('signup')
  @HttpCode(200)
  @ApiOperation({ summary: 'User signup', description: 'Registers a new administrator and organization' })
  @ApiBody({ type: SignupDto })
  @ApiResponse({ status: 200, description: 'Signup result details', type: SignupResponseDto })
  async signup(@Body() dto: SignupDto): Promise<SignupResponseDto> {
    return this.authService.signup(dto);
  }

  @Post(['forgotPassword', 'forgot-password'])
  @HttpCode(200)
  @ApiOperation({ summary: 'Forgot password request', description: 'Triggers reset token generation and sends OTP' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({ status: 200, description: 'OTP result details', type: ForgotPasswordResponseDto })
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<ForgotPasswordResponseDto> {
    return this.authService.forgotPassword(dto);
  }

  @Post('verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify code/token', description: 'Verifies email verification OTP or password reset OTP' })
  @ApiBody({ type: VerifyDto })
  @ApiResponse({ status: 200, description: 'Verification result details', type: VerifyResponseDto })
  async verify(@Body() dto: VerifyDto): Promise<VerifyResponseDto> {
    return this.authService.verifyToken(dto);
  }

  @Post(['resetPassword', 'reset-password'])
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset password', description: 'Resets user password using the temporary JWT verify token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset result details', type: ResetPasswordResponseDto })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<ResetPasswordResponseDto> {
    return this.authService.resetPassword(dto);
  }

  @Delete('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Logout user', description: 'Invalidates session token (handled client-side or via state)' })
  @ApiHeader({ name: 'organization', description: 'Bearer <token> (optional/historical)', required: false })
  @ApiResponse({ status: 200, description: 'Logout result details', type: LogoutResponseDto })
  async logout(@Headers('organization') authHeader?: string): Promise<LogoutResponseDto> {
    // In stateless JWT system, client discarding the token accomplishes logout.
    // If database session blacklist is implemented in future, invalidation can use authHeader.
    return {
      success: true,
      message: 'Successfully logged out',
    };
  }
}
