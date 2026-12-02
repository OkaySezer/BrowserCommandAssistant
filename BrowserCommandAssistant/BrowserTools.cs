using System.ComponentModel;               // for [Description]
using Microsoft.JSInterop;                  // for IJSRuntime
using Microsoft.SemanticKernel;             // for [KernelFunction]

// The "tools" given to the model live in this class. Each [KernelFunction] becomes a tool.
namespace BrowserCommandAssistant
{
    // Registered as a plugin; every [KernelFunction] below is exposed to the model as a tool.
    public class BrowserTools
    {
        private readonly IJSRuntime _js; // used to call functions in interop.js

        public BrowserTools(IJSRuntime js)
        {
            _js = js;
        }

        // TOOL 1: ReadPage
        [KernelFunction]
        [Description("Returns the full HTML content of the active tab. Use this to inspect the page BEFORE doing anything on it.")]
        public async Task<string> ReadPage()
        {
            // Calls the readPage function defined in interop.js.
            return await _js.InvokeAsync<string>("readPage");
        }

        // TOOL 2: RunCode
        [KernelFunction]
        [Description(@"Runs raw JavaScript in the active tab and returns the result. Use it for actions like filling forms or clicking buttons.
                       First call ReadPage to learn the correct ids and selectors, then write raw JS to perform the actions.")]
        public async Task<string> RunCode(string code)
        {
            // Calls the runCode function defined in interop.js.
            return await _js.InvokeAsync<string>("runCode", code);
        }
    }
}

