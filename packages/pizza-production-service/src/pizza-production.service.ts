import { buildClient, sendByApiContract } from '@lokalise/backend-http-client';
import { pizzaIngredientAvailabilityContract } from '@pizza/api-contracts';

export class PizzaProductionService {
  private client: ReturnType<typeof buildClient>;

  constructor(baseUrl: string) {
    this.client = buildClient(baseUrl);
  }

  async checkIngredientAvailability(ingredients: { id: string; units: number }[]) {
    const response = await sendByApiContract(
      this.client,
      pizzaIngredientAvailabilityContract,
      {
        body: {
          ingredients,
        },
      },
    );

    if (response.error) {
      throw response.error;
    }

    return response.result.body;
  }
}
