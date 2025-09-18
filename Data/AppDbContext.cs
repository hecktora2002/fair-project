
using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using FairProject.Models;

namespace FairProject.Data
{
    public class AppDbContext : DbContext
    {
        public DbSet<Product> Products => Set<Product>();

        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        protected override void OnModelCreating(ModelBuilder b)
        {
            
            
            var csvConv = new ValueConverter<List<string>, string>(
                
                v => v == null ? "" : string.Join(",", v),
                
                v => string.IsNullOrWhiteSpace(v)
                        ? new List<string>()
                        : v.Split(new[] { ',' }, StringSplitOptions.None)   
                             .Select(s => s.Trim())
                             .Where(s => s.Length > 0)
                             .ToList()
            );

            b.Entity<Product>()
             .Property(p => p.Tags)
             .HasConversion(csvConv);
        }
    }
}
