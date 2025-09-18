using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.Hosting;
using System.Text.Json;

public class SearchModel : PageModel
{
    private readonly IWebHostEnvironment _env;
    public SearchModel(IWebHostEnvironment env) { _env = env; }

    public string? Query { get; set; }
    public List<SearchItem> Results { get; set; } = new();

    public void OnGet(string? q)
    {
        Query = q?.Trim();
        if (string.IsNullOrWhiteSpace(Query)) return;

        
        try
        {
            var path = Path.Combine(_env.WebRootPath ?? "wwwroot", "data", "products.json");
            if (System.IO.File.Exists(path))
            {
                var json = System.IO.File.ReadAllText(path);
                var products = JsonSerializer.Deserialize<List<Product>>(json) ?? new();
                foreach (var p in products)
                {
                    if (Contains(p.Title, Query) || Contains(p.Description, Query) || Contains(p.Tags, Query))
                    {
                        Results.Add(new SearchItem
                        {
                            Title = p.Title ?? "Ürün",
                            Url = string.IsNullOrWhiteSpace(p.Url) ? "/Products" : p.Url!,
                            Snippet = TrimSnippet(p.Description ?? p.Tags)
                        });
                    }
                }
            }
        }
        catch {  }

        
        var pages = new List<SearchItem>{
            new(){ Title="Anasayfa", Url="/", Snippet="Davlumbaz ve endüstriyel havalandırma çözümleri" },
            new(){ Title="Hakkımızda", Url="/About", Snippet="Fair Mekanik hakkında" },
            new(){ Title="İletişim", Url="/Contact", Snippet="Adres ve iletişim bilgileri" },
            new(){ Title="Ürünler", Url="/Products", Snippet="Tüm ürünler" }
        };
        foreach (var s in pages)
        {
            if (Contains(s.Title, Query) || Contains(s.Snippet, Query))
                Results.Add(s);
        }

        
        Results = Results
          .GroupBy(r => r.Url, StringComparer.OrdinalIgnoreCase)
          .Select(g => g.First()).ToList();
    }

    private static bool Contains(string? text, string? q)
        => !string.IsNullOrWhiteSpace(text) && !string.IsNullOrWhiteSpace(q)
           && text!.Contains(q!, StringComparison.OrdinalIgnoreCase);

    private static string? TrimSnippet(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return s;
        s = s.Trim();
        return s.Length > 160 ? s.Substring(0, 157) + "..." : s;
    }

    public class SearchItem
    {
        public string Title { get; set; } = "";
        public string Url { get; set; } = "/";
        public string? Snippet { get; set; }
    }
    public class Product
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public string? Url { get; set; }
        public string? Tags { get; set; }
    }
}
