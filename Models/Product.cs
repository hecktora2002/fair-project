namespace FairProject.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Title { get; set; } = "";
        public string? Description { get; set; }
        public string? Url { get; set; }              
        public List<string> Tags { get; set; } = new();
        public string? ImageUrl { get; set; }         
    }
}
