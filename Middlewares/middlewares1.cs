namespace hw.Middlewares;

public class Middlewares1
{
    private RequestDelegate _next;
    public Middlewares1(RequestDelegate next)
    {
        this._next = next;
    }
    public async Task Invoke(HttpContext httpContext)
    {
        await httpContext.Response.WriteAsync("👍\n");
        await Task.Delay(1000);
        await _next.Invoke(httpContext);
        await httpContext.Response.WriteAsync("❤️😊😂💕\n");
    }
}
public static partial class MiddlewareExtensions
{
    public static IApplicationBuilder UseMiddleware(this IApplicationBuilder builder)
    {
        return builder.UseMiddleware<Middlewares1>();
    }
}



