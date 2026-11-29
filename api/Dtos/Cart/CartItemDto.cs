namespace api.Dtos.Cart
{
    public class CartItemDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public string? ImageUrl { get; set; }


        public decimal Price { get; set; }
        public decimal LineTotal { get; set; }
    }
}
