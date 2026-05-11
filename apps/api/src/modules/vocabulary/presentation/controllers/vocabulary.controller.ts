import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@infrastructure/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@shared/decorators/current-user.decorator';
import { CreateVocabularyItemUseCase } from '../../application/use-cases/create-vocabulary-item.use-case';
import { ReviewVocabularyItemUseCase } from '../../application/use-cases/review-vocabulary-item.use-case';
import { CreateVocabularyItemDto } from '../dtos/create-vocabulary-item.dto';
import type { UUID } from '@shared/types';

@ApiTags('Vocabulary')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('vocabulary')
export class VocabularyController {
  constructor(
    private readonly createVocabularyItemUseCase: CreateVocabularyItemUseCase,
    private readonly reviewVocabularyItemUseCase: ReviewVocabularyItemUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Add a new vocabulary item' })
  @ApiResponse({ status: 201, description: 'Vocabulary item created successfully' })
  @ApiResponse({ status: 409, description: 'Word already exists in this language' })
  async create(
    @Body() dto: CreateVocabularyItemDto,
    @Query('languageId', ParseUUIDPipe) languageId: UUID,
    @CurrentUser('id') userId: UUID,
  ) {
    return this.createVocabularyItemUseCase.execute({
      userId,
      languageId,
      word: dto.word,
      translation: dto.translation,
      category: dto.category as any,
      pronunciationText: dto.pronunciationText,
      ipa: dto.ipa,
      audioUrl: dto.audioUrl,
      examples: dto.examples,
      notes: dto.notes,
      tags: dto.tags,
      cefrLevel: dto.cefrLevel as any,
      difficulty: dto.difficulty,
    });
  }

  @Post(':id/review')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a review for a vocabulary item (SM-2)' })
  @ApiParam({ name: 'id', description: 'Vocabulary item ID' })
  async review(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() body: { quality: number; responseTimeMs?: number },
    @CurrentUser('id') userId: UUID,
  ) {
    return this.reviewVocabularyItemUseCase.execute({
      userId,
      vocabularyItemId: id,
      quality: body.quality,
      responseTimeMs: body.responseTimeMs,
    });
  }

  @Get('due')
  @ApiOperation({ summary: 'Get vocabulary items due for review' })
  @ApiQuery({ name: 'languageId', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getDueForReview(
    @CurrentUser('id') userId: UUID,
    @Query('languageId') languageId?: UUID,
    @Query('limit') limit?: number,
  ) {
    // This would inject and use the repository or a query use-case
    return { message: 'Due items endpoint' };
  }
}
