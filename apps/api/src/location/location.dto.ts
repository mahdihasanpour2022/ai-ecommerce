import { ApiProperty } from '@nestjs/swagger';

export class LocationOptionDto {
  @ApiProperty({ format: 'uuid' })
  readonly id!: string;

  @ApiProperty()
  readonly name!: string;
}
