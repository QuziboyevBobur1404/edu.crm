import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateExamDto {
  @ApiProperty({ example: 'Oylik test #1' })
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  groupId: string;

  @ApiProperty({ example: 100 })
  @IsNumber() @Min(1)
  maxScore: number;

  @ApiProperty({ example: '2025-03-15' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional() @IsString()
  startTime?: string;

  @ApiPropertyOptional({ example: '11:00' })
  @IsOptional() @IsString()
  endTime?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  description?: string;
}
