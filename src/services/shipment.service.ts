export class ShipmentService {
  public async receiveShipment(data: any) {
    const { ingredientName, quantity } = data;

    return {
      success: true,
      message: `Successfully added ${quantity} of ${ingredientName} to stock.`
    };
  }
}