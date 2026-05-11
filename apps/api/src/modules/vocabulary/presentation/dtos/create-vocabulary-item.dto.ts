import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  IsUrl,
  Min,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export enum WordCategoryDto {
  NOUN = 'noun',
  VERB = 'verb',
  ADJECTIVE = 'adjective',
  ADVERB = 'adverb',
  PRONOUN = 'pronoun',
  PREPOSITION = 'preposition',
  CONJUNCTION = 'conjunction',
  INTERJECTION = 'interjection',
  PHRASE = 'phrase',
  OTHER = 'other',
}

export enum CefrLevelDto {
  A1 = 'A1',
  A2 = 'A2',
  B1 = 'B1',
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
}

export class CreateVocabularyItemDto {
  @ApiProperty({ example: 'bonjour', description: 'The word to learn' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(200)
  @Transform(({ value }) => value?.trim())
  word: string;

  @ApiProperty({ example: 'hello', description: 'Translation of the word' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  translation: string;

  @ApiProperty({ enum: WordCategoryDto, example: WordCategoryDto.NOUN })
  @IsEnum(WordCategoryDto)
  category: WordCategoryDto;

  @ApiPropertyOptional({ example: 'bɔ̃.ʒuʁ' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  pronunciationText?: string;

  @ApiPropertyOptional({ example: '/bɔ̃ʒuʁ/' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ipa?: string;

  @ApiPropertyOptional({ description: 'URL to audio pronunciation file' })
  @IsOptional()
  @IsUrl()
  audioUrl?: string;

  @ApiPropertyOptional({ type: [String], example: ['Bonjour, comment allez-vous?'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  examples?: string[];

  @ApiPropertyOptional({ example: 'Used as a greeting in French' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({ type: [String], example: ['greetings', 'everyday'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ enum: CefrLevelDto, example: CefrLevelDto.A1 })
  @IsOptional()
  @IsEnum(CefrLevelDto)
  cefrLevel?: CefrLevelDto;

  @ApiPropertyOptional({ minimum: 1, maximum: 5, example: 2 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  difficulty?: number;
}
