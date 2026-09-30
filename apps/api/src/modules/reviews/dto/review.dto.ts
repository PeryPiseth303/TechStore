import { IsString, IsNumber, Min, Max, IsOptional, IsBoolean } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateReviewDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ example: "Best laptop I've ever owned" })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ example: "The M3 Max chip runs local LLMs with ease. Battery life lasts all day." })
  @IsString()
  comment: string;
}

export class ModerateReviewDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isApproved: boolean;
}
