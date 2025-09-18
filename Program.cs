
using System.Text.Json;
using FairProject.Data;      
using FairProject.Models;   
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddRazorPages();


builder.Services.AddDbContext<AppDbContext>(opt =>
{
    opt.UseSqlite("Data Source=fair.db");
});


builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNameCaseInsensitive = true;
});


builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()
));

var app = builder.Build();



app.UseRouting();
app.UseCors();              
app.UseAuthorization();

app.MapStaticAssets();
app.MapRazorPages().WithStaticAssets();


app.MapGet("/api/health", () => Results.Ok(new { ok = true }));


var products = app.MapGroup("/api/products");


products.MapGet("", async (string? q, AppDbContext db) =>
{
    var query = db.Products.AsQueryable();
    if (!string.IsNullOrWhiteSpace(q))
        query = query.Where(p =>
            p.Title.Contains(q) ||
            (p.Description ?? "").Contains(q)
        );

    var list = await query.OrderBy(p => p.Id).ToListAsync();
    return Results.Ok(list);
});


products.MapGet("{id:int}", async (int id, AppDbContext db) =>
{
    var p = await db.Products.FindAsync(id);
    return p is null ? Results.NotFound() : Results.Ok(p);
});


products.MapPost("", async (Product dto, AppDbContext db) =>
{
    
    db.Products.Add(dto);
    await db.SaveChangesAsync();
    return Results.Created($"/api/products/{dto.Id}", dto);
});


products.MapPut("{id:int}", async (int id, Product dto, AppDbContext db) =>
{
    var p = await db.Products.FindAsync(id);
    if (p is null) return Results.NotFound();

    p.Title = dto.Title;
    p.Description = dto.Description;
    p.Url = dto.Url;
    p.Tags = dto.Tags ?? new List<string>();
    p.ImageUrl = dto.ImageUrl;          

    await db.SaveChangesAsync();
    return Results.Ok(p);
});


products.MapDelete("{id:int}", async (int id, AppDbContext db) =>
{
    var p = await db.Products.FindAsync(id);
    if (p is null) return Results.NotFound();

    db.Remove(p);
    await db.SaveChangesAsync();
    return Results.NoContent();
});


app.MapPost("/api/contact", (ContactDto dto) =>
{
    
    return Results.Ok(new { ok = true });
});



static string? GetStr(JsonElement e, string name)
{
    if (e.TryGetProperty(name, out var p))
        return p.ValueKind == JsonValueKind.String ? p.GetString() : p.ToString();
    return null;
}

static List<string> ParseTags(JsonElement e)
{
    var list = new List<string>();
    if (!e.TryGetProperty("Tags", out var t)) return list;

    if (t.ValueKind == JsonValueKind.Array)
    {
        foreach (var it in t.EnumerateArray())
            if (it.ValueKind == JsonValueKind.String)
                list.Add((it.GetString() ?? "").Trim());
    }
    else if (t.ValueKind == JsonValueKind.String)
    {
        var raw = t.GetString() ?? "";
        list = raw.Split(',', StringSplitOptions.RemoveEmptyEntries)
                  .Select(s => s.Trim())
                  .Where(s => s.Length > 0)
                  .ToList();
    }
    return list;
}


using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();

    if (!await db.Products.AnyAsync())
    {
        var webRoot = app.Environment.WebRootPath ?? "wwwroot";
        var path = Path.Combine(webRoot, "data", "products.json");
        if (File.Exists(path))
        {
            var json = await File.ReadAllTextAsync(path);
            using var doc = JsonDocument.Parse(json);

            if (doc.RootElement.ValueKind == JsonValueKind.Array)
            {
                var toAdd = new List<Product>();
                foreach (var el in doc.RootElement.EnumerateArray())
                {
                    toAdd.Add(new Product
                    {
                        Title       = GetStr(el, "Title") ?? "",
                        Description = GetStr(el, "Description"),
                        Url         = GetStr(el, "Url"),
                        ImageUrl    = GetStr(el, "ImageUrl") ?? GetStr(el, "Image"), 
                        Tags        = ParseTags(el)
                    });
                }

                if (toAdd.Count > 0)
                {
                    db.Products.AddRange(toAdd);
                    await db.SaveChangesAsync();
                }
            }
        }
    }
}

app.Run();


public record ContactDto(string Name, string Email, string Message);
