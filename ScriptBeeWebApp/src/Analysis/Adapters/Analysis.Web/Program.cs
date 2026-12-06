using DxWorks.ScriptBee.Analysis.Sdk.Extensions;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using ScriptBee.Analysis.Web.Extensions;
using ScriptBee.Common.Web.EndpointDefinition;
using ScriptBee.Common.Web.Extensions;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);

builder
    .Services.AddConfiguredHealthChecks()
    .AddSerilog()
    .AddOpenApi(options =>
    {
        options.AddDocumentTransformer(
            (document, _, _) =>
            {
                document.Info.Title = "ScriptBee Analysis API";
                document.Info.Version = "v2";
                document.Info.Description =
                    "API for ScriptBee Analysis service, responsible for running scripts and processing data.";
                return Task.CompletedTask;
            }
        );

        options.StripWebPrefix();
        options.AddDescriptionSupport();
    })
    .AddProblemDetailsDefaults()
    .AddSdkServices()
    .AddCommonServices()
    .AddInstanceConfig()
    .AddAnalysisSdk(builder.Configuration)
    .AddPluginServices("ScriptBee:Plugins")
    .AddRunScriptServices()
    .AddAnalysisSdkTelemetry(builder.Configuration);

builder.Services.Configure<KestrelServerOptions>(options =>
{
    var maxRequestBodySizeBytes = builder.Configuration.GetValue<long?>(
        "ScriptBee:Kestrel:MaxRequestBodySizeBytes"
    );
    options.Limits.MaxRequestBodySize = maxRequestBodySizeBytes;
});

builder.Host.UseSerilog();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapSwaggerUi();
}

app.UseStaticFiles();
app.UseRouting();

app.MapHealthChecksEndpoint();

app.UseSerilogRequestLogging(options =>
{
    options.GetLevel = (ctx, _, ex) =>
        ex is not null ? LogEventLevel.Error
        : ctx.Request.Path.StartsWithSegments("/health") ? LogEventLevel.Debug
        : LogEventLevel.Information;

    options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
    {
        diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value);
        diagnosticContext.Set("RequestScheme", httpContext.Request.Scheme);
        if (httpContext.Request.Headers.TryGetValue("X-Client-Id", out var clientId))
        {
            diagnosticContext.Set("ClientId", clientId.ToString());
        }
    };
});

app.UseExceptionEndpoint();

app.UseEndpoints(_ => { });

app.UseEndpointDefinitions();

app.Run();
