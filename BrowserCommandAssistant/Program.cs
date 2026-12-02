using BrowserCommandAssistant;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using Microsoft.JSInterop;
using Microsoft.SemanticKernel;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");

builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });

// Semantic Kernel — the Gemini connection is configured here.
builder.Services.AddScoped(sp =>
{
    var kernelBuilder = Kernel.CreateBuilder();
    kernelBuilder.AddGoogleAIGeminiChatCompletion(
        modelId: "gemini-3.1-flash-lite",
        apiKey: "PASTE YOUR API KEY IN HERE", // put your Gemini API key here
        httpClient: sp.GetRequiredService<HttpClient>());   // ← provide the browser-compatible HttpClient to SK

    var kernel = kernelBuilder.Build();

    // Register the tools (plugin) so the model can call them, then return the kernel.
    kernel.Plugins.AddFromObject(new BrowserTools(sp.GetRequiredService<IJSRuntime>()));
    return kernel;
});

await builder.Build().RunAsync();
