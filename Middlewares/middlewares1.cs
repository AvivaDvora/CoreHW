using System.Diagnostics;

namespace hw.Middlewares;

public class Middlewares1
{
    private readonly RequestDelegate _next;
    private readonly ILogger<Middlewares1> _logger;

    public Middlewares1(RequestDelegate next, ILogger<Middlewares1> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext httpContext)
    {
        var stopwatch = Stopwatch.StartNew();

        _logger.LogInformation(
            "Request started: {Method} {Path}",
            httpContext.Request.Method,
            httpContext.Request.Path);

        try
        {
            await _next(httpContext);
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "Request failed: {Method} {Path}",
                httpContext.Request.Method,
                httpContext.Request.Path);
            throw;
        }
        finally
        {
            stopwatch.Stop();
            _logger.LogInformation(
                "Request finished: {Method} {Path} -> {StatusCode} ({Elapsed} ms)",
                httpContext.Request.Method,
                httpContext.Request.Path,
                httpContext.Response.StatusCode,
                stopwatch.ElapsedMilliseconds);
        }
    }
}

public static partial class MiddlewareExtensions
{
    public static IApplicationBuilder UseMiddleware(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<Middlewares1>();
    }
}
