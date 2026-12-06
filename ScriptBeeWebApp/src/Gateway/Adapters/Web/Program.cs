using FluentValidation;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using ScriptBee.Adapters.Notifications.SignalR;
using ScriptBee.Adapters.Notifications.SignalR.Hubs;
using ScriptBee.Artifacts.Extensions;
using ScriptBee.Common.Web;
using ScriptBee.Common.Web.EndpointDefinition;
using ScriptBee.Common.Web.Extensions;
using ScriptBee.Common.Web.Services;
using ScriptBee.Plugins.Marketplace.Extensions;
using ScriptBee.Rest.Extensions;
using ScriptBee.UseCases.Gateway.Plugins;
using ScriptBee.Web.EndpointDefinitions;
using ScriptBee.Web.Extensions;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);

var mongoConnectionString = builder.Configuration.GetConnectionString("mongodb");

builder
    .Services.AddConfiguredHealthChecks()
    .AddHttpContextAccessor()
    .AddSerilog()
    .AddAntiforgeryHeader()
    .AddOpenApi(options =>
    {
        options.AddDocumentTransformer(
            (document, _, _) =>
            {
                document.Info.Title = "ScriptBee Gateway API";
                document.Info.Version = "v2";
                document.Info.Description =
                    "API for ScriptBee Gateway service, managing projects, plugins, and analysis.";
                return Task.CompletedTask;
            }
        );

        options.StripWebPrefix();
        options.AddDescriptionSupport();
    })
    .AddValidatorsFromAssemblyContaining<IEndpointDefinitionMarker>()
    .AddProblemDetailsDefaults()
    .AddMongoDb(mongoConnectionString)
    .AddCommonServices()
    .AddArtifactFileAdapters()
    .AddRestConfig()
    .AddAnalysisConfig("ScriptBee:Analysis", builder.Configuration)
    .AddScriptBeeMarketplaceClient()
    .AddUserManagementServices("ScriptBee:UserManagement")
    .AddInstanceManagementServices("ScriptBee:Instance")
    .AddPluginServices("ScriptBee:Plugins")
    .AddProjectLiveUpdates()
    .AddAuthenticationConfig(builder.Configuration)
    .AddScriptBeeTelemetry(builder.Configuration, "scriptbee.gateway");

builder.Services.AddEndpointDefinitions(
    typeof(IEndpointDefinition),
    typeof(IEndpointDefinitionMarker)
);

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

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRouting();
app.UseMiddleware<ClientIdMiddleware>();

app.UseAntiforgery();
app.UseAntiforgeryHeader();

app.UseAuthentication();
app.UseAuthorization();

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
        if (httpContext.User.Identity?.IsAuthenticated == true)
        {
            diagnosticContext.Set("UserName", httpContext.User.Identity.Name);
        }
    };
});

app.UseExceptionEndpoint();

app.UseEndpoints(_ => { });

app.MapHub<ProjectLiveUpdatesHub>("/api/projectLiveUpdates").RequireAuthorization();

app.UseEndpointDefinitions();

app.MapFallbackToFile("index.html");

await MongoDbExtensions.CreateMongodbIndexes(app.Services, app.Lifetime.ApplicationStopping);

var pluginManager = app.Services.GetRequiredService<IManagePluginsUseCase>();

pluginManager.LoadPlugins();

await app.RunAsync(app.Lifetime.ApplicationStopping);
