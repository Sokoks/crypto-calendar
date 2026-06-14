export interface StablecoinToken {
  symbol: string
  name: string
  address: `0x${string}`
  decimals: number
}

export const STABLECOINS_BY_CHAIN: Record<number, StablecoinToken[]> = {
  1: [
    { symbol: 'USDT', name: 'Tether USD', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', decimals: 18 },
  ],
  42161: [
    { symbol: 'USDT', name: 'Tether USD', address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', decimals: 6 },
    { symbol: 'USDC.e', name: 'Bridged USDC', address: '0xFF970A61A04b1cA14834A6f7c94B9e2A4b544c8', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', decimals: 18 },
  ],
  8453: [
    { symbol: 'USDC', name: 'USD Coin', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
    { symbol: 'USDbC', name: 'USD Base Coin', address: '0xd9aAEc86B65D6f9614d87516Cfa915B795d0536', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb', decimals: 18 },
  ],
  137: [
    { symbol: 'USDT', name: 'Tether USD', address: '0xc2132D05D31c914a2C166bAFb587B2B3188B4f', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359', decimals: 6 },
    { symbol: 'USDC.e', name: 'Bridged USDC', address: '0x2791Bca1f2de4661ED88A30c99A7a9449Aa84174', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x8f3Cf7ad23Cd3CaDbD9735AFf58c9B97e8531eE', decimals: 18 },
  ],
  10: [
    { symbol: 'USDT', name: 'Tether USD', address: '0x94b008aA0059cC1Ad3990A4cf160A73c5152D1E8', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85', decimals: 6 },
    { symbol: 'USDC.e', name: 'Bridged USDC', address: '0x7F5c764cBc14f9669B88837ca1490cA17E316E02', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', decimals: 18 },
  ],
  56: [
    { symbol: 'USDT', name: 'Tether USD', address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x8AC76a51cc950d9822ED9044C169F925F8F6cFF', decimals: 18 },
    { symbol: 'BUSD', name: 'Binance USD', address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56', decimals: 18 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x1AF3F329e8BE154074D8769D1FFA4e4CE5c783B7', decimals: 18 },
  ],
  43114: [
    { symbol: 'USDT', name: 'Tether USD', address: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E', decimals: 6 },
    { symbol: 'USDC.e', name: 'Bridged USDC', address: '0xA7D7079b0FEaD91F3e65f86E891Fc9E420f9C2b1', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0xd586E7F844cEa2F87f50152665BCbc2C279D7258', decimals: 18 },
  ],
  59144: [
    { symbol: 'USDT', name: 'Tether USD', address: '0xA219439258ca9da29E9Cc4cE5596924745e12b93', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x176211869cA2b568f2A7D4EE941E073a821EE58', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x4AF15ec2A0BD43Db75dd04E62FAA3B8EF036b87D', decimals: 18 },
  ],
  324: [
    { symbol: 'USDT', name: 'Tether USD', address: '0x493257fD37EDB34451f62EDf8Ddfa2B1a64438D0', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x4B9eb6c0B6EAa74c05796f82fe88bB5E3B1141fC', decimals: 18 },
  ],
  534352: [
    { symbol: 'USDT', name: 'Tether USD', address: '0xf55BEC9c407D6DDE9bf4A2d9A12Bcb097d3111ad', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x06eFdBFf2a14a7c8E8DEB4d80C72D0e8614e8c7', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x80D2Be4eeA1dB0bFe5200559F9cFcF8F0A2b0860', decimals: 18 },
  ],
  5000: [
    { symbol: 'USDT', name: 'Tether USD', address: '0x201EBa5CC16d7C01A00eDaD5C09F4Bf7cd283c72', decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x09Bc4E0D864854c6AfD6cF942c352a3D1F94a389', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x3070bDEDf4868C406E3a8816e81246D17801B9b0', decimals: 18 },
  ],
  250: [
    { symbol: 'USDC', name: 'USD Coin', address: '0x04068DB7155acFDDde9aF4a2d9A12Bcb097d3111ad', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0x8D11eC38a3EB5E956B052d67eA29018307E02529', decimals: 18 },
  ],
  100: [
    { symbol: 'USDC', name: 'USD Coin', address: '0xDDAfbb505ad214D19c70Da103ceEDA1fd096e75', decimals: 6 },
    { symbol: 'USDT', name: 'Tether USD', address: '0x4ECaBa5870353805a9F068101A40E0f32ed605Ce', decimals: 6 },
    { symbol: 'DAI', name: 'xDAI Stablecoin', address: '0xE4AD5bE0E673eeB04835Ba794f74408AA7453F60', decimals: 18 },
  ],
  42220: [
    { symbol: 'USDC', name: 'USD Coin', address: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C', decimals: 6 },
    { symbol: 'USDT', name: 'Tether USD', address: '0x48065fbBE25f9C7f64537b96324320e5F8bb2145', decimals: 6 },
    { symbol: 'cUSD', name: 'Celo Dollar', address: '0x765DE816845861e75A25CA122bb6898B8B1282a0', decimals: 18 },
  ],
  81457: [
    { symbol: 'USDB', name: 'USDB', address: '0x4300000000000000000000000000000000000000', decimals: 18 },
    { symbol: 'USDC', name: 'USD Coin', address: '0x4300000000000000000000000000000000000003', decimals: 6 },
  ],
  25: [
    { symbol: 'USDC', name: 'USD Coin', address: '0xc21223249CA28397A4c7940865b9Dd621415f75', decimals: 6 },
    { symbol: 'USDT', name: 'Tether USD', address: '0x66e428c3f67a68878506eA8E36D1A1EDcda04bcB', decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: '0xF2001B145b43032AAF2E0280Af5AfE9FC95C476F', decimals: 18 },
  ],
  1284: [
    { symbol: 'USDC', name: 'USD Coin', address: '0x818ec0AAb0929D35083Bb50EdD32617f4CFA7FB', decimals: 6 },
    { symbol: 'USDT', name: 'Tether USD', address: '0xeFAeeE334F074fd67A32E4fc236a7EAe495bD7B', decimals: 6 },
  ],
  1329: [
    { symbol: 'USDC', name: 'USD Coin', address: '0x3894085ef7ff0f0ea3c8dc7a131223034334bE6', decimals: 6 },
    { symbol: 'USDT', name: 'Tether USD', address: '0xb75D0B6cB7910B46b0e1F1B4E45D2BeE9e9DE3c', decimals: 6 },
  ],
}

export function getStablecoinsForChain(chainId: number) {
  return STABLECOINS_BY_CHAIN[chainId] ?? []
}
