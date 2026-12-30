import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsUUID, MinLength } from "class-validator";

export class GoogleLoginDto {
  @ApiProperty({ description: "Google ID token from the website sign-in flow" })
  @IsString()
  @MinLength(1)
  idToken!: string;

  @ApiPropertyOptional({
    description: "Guest browser identity to merge into the Google account",
    format: "uuid",
  })
  @IsOptional()
  @IsUUID()
  browserId?: string;
}

export class GoogleUserDto {
  @ApiProperty({ example: "google-123" })
  id!: string;

  @ApiProperty({ enum: ["google"] })
  kind!: "google";

  @ApiPropertyOptional({ example: "person@example.com" })
  email?: string;

  @ApiPropertyOptional({ example: "Alex" })
  displayName?: string;
}

export class GoogleLoginResponseDto {
  @ApiProperty()
  sessionToken!: string;

  @ApiProperty({ type: GoogleUserDto })
  user!: GoogleUserDto;
}

export class LogoutResponseDto {
  @ApiProperty({ example: true })
  ok!: true;
}

export class GuestMeResponseDto {
  @ApiProperty({ enum: ["guest"] })
  kind!: "guest";

  @ApiProperty({ format: "uuid" })
  browserId!: string;
}

export class GoogleMeResponseDto {
  @ApiProperty({ enum: ["google"] })
  kind!: "google";

  @ApiProperty({ type: GoogleUserDto })
  user!: GoogleUserDto;
}
