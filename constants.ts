
import { AppData, Store } from './types';

export const INITIAL_DATA: AppData = {
  adminEmail: 'teste@123',
  adminPassword: '123456',
  stores: [
    {
      id: 'store-1',
      name: 'Delícias da Maria',
      type: 'sweets',
      logo: 'https://picsum.photos/seed/sweets/200/200',
      whatsapp: '5511999999999',
      email: 'contato@deliciasmaria.com',
      instagram: '@deliciasdamaria',
      defaultMessage: 'Olá! Gostaria de fazer um pedido do catálogo:',
      primaryColor: 'pink-500',
      secondaryColor: 'pink-50',
    },
    {
      id: 'store-2',
      name: 'Luxo & Brilho',
      type: 'accessories',
      logo: 'https://picsum.photos/seed/acc/200/200',
      whatsapp: '5511888888888',
      email: 'vendas@luxobrilho.com',
      instagram: '@luxobrilho_acessorios',
      defaultMessage: 'Olá! Vi seu catálogo e me interessei por esses itens:',
      primaryColor: 'amber-600',
      secondaryColor: 'amber-50',
    }
  ],
  categories: [
    { id: 'cat-1', storeId: 'store-1', name: 'Brigadeiros' },
    { id: 'cat-2', storeId: 'store-1', name: 'Bolos de Pote' },
    { id: 'cat-3', storeId: 'store-2', name: 'Colares' },
    { id: 'cat-4', storeId: 'store-2', name: 'Brincos' },
  ],
  products: [
    {
      id: 'p-1',
      storeId: 'store-1',
      categoryId: 'cat-1',
      name: 'Brigadeiro Gourmet Belga',
      price: 4.50,
      description: 'Feito com chocolate belga legítimo.',
      image: 'https://picsum.photos/seed/b1/400/400',
      isAvailable: true,
    },
    {
      id: 'p-2',
      storeId: 'store-1',
      categoryId: 'cat-2',
      name: 'Bolo de Pote Ninho com Nutella',
      price: 15.00,
      description: 'O queridinho da loja.',
      image: 'https://picsum.photos/seed/b2/400/400',
      isAvailable: true,
    },
    {
      id: 'p-3',
      storeId: 'store-2',
      categoryId: 'cat-3',
      name: 'Colar Veneziana Banhado a Ouro',
      price: 89.90,
      description: 'Elegância para o dia a dia.',
      image: 'https://picsum.photos/seed/a1/400/400',
      isAvailable: true,
    }
  ]
};
