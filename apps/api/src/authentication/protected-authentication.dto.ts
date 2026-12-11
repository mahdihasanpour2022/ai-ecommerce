import { ApiProperty } from '@nestjs/swagger';

export class CsrfResponseDto {
  @ApiProperty({ description: 'Stable session-bound CSRF token also issued as a readable cookie.' })
  csrfToken!: string;
}

export class CurrentAdminDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '+989217101700' })
  mobile!: string;

  @ApiProperty({ required: false, nullable: true })
  displayName!: string | null;
}

export class CurrentAuthorizationDto {
  @ApiProperty({ type: [String], example: ['SUPER_ADMIN'] })
  roles!: string[];

  @ApiProperty({ type: [String], example: ['admin.access'] })
  permissions!: string[];
}

export class CurrentAuthenticationResponseDto {
  @ApiProperty({ type: CurrentAdminDto })
  admin!: CurrentAdminDto;

  @ApiProperty({ type: CurrentAuthorizationDto })
  authorization!: CurrentAuthorizationDto;
}

export class AuthenticationBootstrapResponseDto extends CurrentAuthenticationResponseDto {
  @ApiProperty({ description: 'Session-bound CSRF token also issued as a readable cookie.' })
  csrfToken!: string;
}
