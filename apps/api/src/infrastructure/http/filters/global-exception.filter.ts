import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  DomainException,
  EntityNotFoundException,
  DuplicateEntityException,
  BusinessRuleViolationException,
  UnauthorizedDomainException,
} from '@domain/exceptions/domain.exception';

interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  code?: string;
  timestamp: string;
  path: string;
  requestId?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request);

    if (errorResponse.statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.url} → ${errorResponse.statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`${request.method} ${request.url} → ${errorResponse.statusCode}: ${errorResponse.message}`);
    }

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown, request: Request): ErrorResponse {
    const timestamp = new Date().toISOString();
    const path = request.url;
    const requestId = request.headers['x-request-id'] as string;

    if (exception instanceof EntityNotFoundException) {
      return { statusCode: 404, error: 'Not Found', message: exception.message, code: exception.code, timestamp, path, requestId };
    }
    if (exception instanceof DuplicateEntityException) {
      return { statusCode: 409, error: 'Conflict', message: exception.message, code: exception.code, timestamp, path, requestId };
    }
    if (exception instanceof UnauthorizedDomainException) {
      return { statusCode: 403, error: 'Forbidden', message: exception.message, code: exception.code, timestamp, path, requestId };
    }
    if (exception instanceof BusinessRuleViolationException) {
      return { statusCode: 422, error: 'Unprocessable Entity', message: exception.message, code: exception.code, timestamp, path, requestId };
    }
    if (exception instanceof DomainException) {
      return { statusCode: 400, error: 'Bad Request', message: exception.message, code: exception.code, timestamp, path, requestId };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const message = typeof exceptionResponse === 'object' && 'message' in exceptionResponse
        ? Array.isArray((exceptionResponse as any).message)
          ? (exceptionResponse as any).message[0]
          : (exceptionResponse as any).message
        : exception.message;
      return { statusCode: status, error: exception.name, message, timestamp, path, requestId };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
      timestamp,
      path,
      requestId,
    };
  }
}
