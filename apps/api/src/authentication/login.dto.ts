import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorDto {
  @ApiProperty({ example: 401 })
  statusCode!: number;

  @ApiProperty({ example: true })
  hasError!: boolean;

  @ApiProperty({ example: 'AUTHENTICATION_REQUIRED' })
  code!: string;

  @ApiProperty({ example: 'برای ادامه وارد حساب ادمین شوید.' })
  message!: string;

  @ApiProperty({ example: 0 })
  count!: number;

  @ApiProperty({ type: 'null', example: null })
  result!: null;

  @ApiProperty({ type: 'null', example: null })
  singleResult!: null;

  @ApiProperty({ nullable: true, example: null })
  details!: unknown;
}
