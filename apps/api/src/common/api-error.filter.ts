import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";

type HttpError = {
  statusCode?: number;
  message?: unknown;
  error?: unknown;
};

@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<{
      status: (code: number) => { json: (payload: unknown) => void };
    }>();
    const request = ctx.getRequest() as {
      path?: string;
      requestId?: string;
      headers?: Record<string, string | string[] | undefined>;
    };

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const rawError =
      exception instanceof HttpException
        ? (exception.getResponse() as HttpError | string)
        : "Internal server error";
    const code = toErrorCode(status);

    const message = (() => {
      if (typeof rawError === "string") {
        return rawError;
      }
      if (typeof rawError === "object" && rawError !== null) {
        if (Array.isArray(rawError.message)) {
          return rawError.message.join(" | ");
        }
        if (typeof rawError.message === "string") {
          return rawError.message;
        }
      }
      return "Request failed";
    })();

    response.status(status).json({
      error: {
        code,
        status,
        message,
      },
      request: {
        requestId: request.requestId ?? "",
        path: request.path,
      },
    });
  }
}

function toErrorCode(status: number) {
  if (status === 400) {
    return "validation_failed";
  }
  if (status === 401) {
    return "auth_required";
  }
  if (status === 403) {
    return "forbidden";
  }
  if (status >= 500) {
    return "server_error";
  }
  return "request_error";
}
