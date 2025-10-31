import { AbstractHttpAdapter } from '@nestjs/core';
import {
  Catch,
  ArgumentsHost,
  ExceptionFilter,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { isArray } from 'class-validator';
import { ThrottlerException } from '@nestjs/throttler';
import { Error as MongooseError } from 'mongoose';
@Catch()
export class ErrorFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: AbstractHttpAdapter) {}

  catch(exception: any, host: ArgumentsHost): void {
    let errorMessage: any;
    let httpStatus: number;
    const httpAdapter = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    if (exception instanceof ThrottlerException) {
      httpStatus = 429;
      errorMessage = 'Trop de requêtes, veuillez réessayer plus tard.';
    } else if (exception instanceof MongooseError.ValidationError) {
      httpStatus = 422;
      errorMessage = Object.values(exception.errors)
        .map((e) => e.message)
        .join(' & ');
    } else if (exception instanceof MongooseError.CastError) {
      httpStatus = 400;
      errorMessage = `La valeur '${exception.value}' n'est pas valide pour le champ '${exception.path}'.`;
    } else if (exception.code === 11000) {
      // Erreur de clé dupliquée de MongoDB
      httpStatus = 409; // Conflit
      const field = Object.keys(exception.keyValue)[0];
      const value = exception.keyValue[field];
      errorMessage = `Le champ '${field}' avec la valeur '${value}' existe déjà.`;
    } else if (exception instanceof NotFoundException) {
      httpStatus = 404;
      errorMessage = exception.message;
    } else if (exception instanceof UnauthorizedException) {
      httpStatus = 401;
      const messages = (exception.getResponse() as any)?.message;
      errorMessage = isArray(messages) ? messages.join(' & ') : messages;
    } else if (exception instanceof ForbiddenException) {
      httpStatus = 403;
      errorMessage =
        (exception.getResponse() as any)?.message ||
        "Accès interdit. Vous n'avez pas les permissions nécessaires.";
    } else if (exception instanceof ConflictException) {
      httpStatus = 409;
      // console.log("exception.message",exception);
      // console.log("exception.response",exception.message);

      errorMessage =
        exception.message ??
        "Conflit de données. L'opération demandée ne peut pas être effectuée.";
    } else if (exception instanceof BadRequestException) {
      const messages = (exception.getResponse() as any)?.message;
      errorMessage = isArray(messages) ? messages.join(' & ') : messages;
      httpStatus = exception.getStatus();
    } else {
      console.log('Erreur non gérée :', exception);
      if (exception.code === 'EDNS') {
        httpStatus = 500;
        errorMessage = 'Le service de messagerie ne fonctionne pas.';
      } else {
        httpStatus = 500;
        errorMessage =
          "Une erreur interne s'est produite. Veuillez réessayer plus tard.";
      }
    }

    const errorResponse = {
      message:
        typeof errorMessage === 'string'
          ? errorMessage.split('\n\n').at(-1)
          : errorMessage,
      success: false,
      status: httpStatus,
      data: null,
    };

    httpAdapter.reply(ctx.getResponse(), errorResponse, httpStatus);
  }
}
