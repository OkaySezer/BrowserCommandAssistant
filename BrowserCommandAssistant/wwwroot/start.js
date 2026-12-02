// Inside a Chrome extension, files starting with "_framework" can't be loaded,
// so we use "framework" instead.
Blazor.start({
    loadBootResource: function (type, name, defaultUri, integrity) {
        return defaultUri.replace('_framework', 'framework');
    }
});