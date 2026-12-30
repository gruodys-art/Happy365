import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { CurrentIdentity, CurrentSessionToken } from "../decorators/current-identity.decorator";
import {
  GoogleLoginDto,
  GoogleLoginResponseDto,
  GoogleMeResponseDto,
  GuestMeResponseDto,
  LogoutResponseDto,
} from "../dto/auth.dto";
import { RequestIdentity } from "../domain/identity";
import { IdentityGuard, SessionGuard } from "../guards/identity.guard";
import { AuthService } from "../services/auth.service";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("google")
  @ApiOperation({
    summary: "Sign in with Google",
    description:
      "Verifies a Google ID token, creates a session, and optionally merges guest browser days into the Google account.",
  })
  @ApiOkResponse({ type: GoogleLoginResponseDto })
  loginWithGoogle(@Body() dto: GoogleLoginDto): Promise<GoogleLoginResponseDto> {
    return this.authService.loginWithGoogle(dto.idToken, dto.browserId);
  }

  @Post("logout")
  @UseGuards(SessionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Sign out of the current Google session" })
  @ApiOkResponse({ type: LogoutResponseDto })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  logout(
    @CurrentSessionToken() sessionToken: string,
  ): Promise<LogoutResponseDto> {
    return this.authService.logout(sessionToken);
  }

  @Get("me")
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({ summary: "Get the current guest or Google identity" })
  @ApiOkResponse({ type: GuestMeResponseDto })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  me(
    @CurrentIdentity() identity: RequestIdentity,
  ): GuestMeResponseDto | GoogleMeResponseDto {
    return this.authService.me(identity);
  }
}
