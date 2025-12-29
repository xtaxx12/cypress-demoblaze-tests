import { faker } from '@faker-js/faker';

export const generateUsername = () => {
    const timestamp = Date.now();
    const randomSuffix = faker.string.alphanumeric(6);
    return `testuser_${timestamp}_${randomSuffix}`;
};

export const generatePassword = (length = 12) => {
    return faker.internet.password({
        length,
        memorable: false,
        pattern: /[A-Za-z0-9!@#$%]/
    });
};

export const generateUser = () => ({
    username: generateUsername(),
    password: generatePassword()
});

export const generateCheckoutData = (overrides = {}) => ({
    name: faker.person.fullName(),
    country: faker.location.country(),
    city: faker.location.city(),
    creditCard: faker.finance.creditCardNumber('################'),
    month: String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
    year: String(faker.number.int({ min: 2024, max: 2030 })),
    ...overrides
});

export const generateEmail = () => {
    return faker.internet.email();
};

export const generatePhone = () => {
    return faker.phone.number();
};

export const getRandomProduct = (category = null) => {
    const products = {
        phones: [
            { name: 'Samsung galaxy s6', price: 360 },
            { name: 'Nokia lumia 1520', price: 820 },
            { name: 'Nexus 6', price: 650 },
            { name: 'Samsung galaxy s7', price: 800 },
            { name: 'Iphone 6 32gb', price: 790 },
            { name: 'Sony xperia z5', price: 320 },
            { name: 'HTC One M9', price: 700 }
        ],
        laptops: [
            { name: 'Sony vaio i5', price: 790 },
            { name: 'Sony vaio i7', price: 790 },
            { name: 'MacBook air', price: 700 },
            { name: 'Dell i7 8gb', price: 700 },
            { name: '2017 Dell 15.6 Inch', price: 800 },
            { name: 'MacBook Pro', price: 1100 }
        ],
        monitors: [
            { name: 'Apple monitor 24', price: 400 },
            { name: 'ASUS Full HD', price: 230 }
        ]
    };

    if (category && products[category]) {
        const categoryProducts = products[category];
        return categoryProducts[Math.floor(Math.random() * categoryProducts.length)];
    }

    const allProducts = [...products.phones, ...products.laptops, ...products.monitors];
    return allProducts[Math.floor(Math.random() * allProducts.length)];
};

export const getRandomProducts = (count = 2) => {
    const products = [];
    const allProducts = [
        ...getProductsByCategory('phones'),
        ...getProductsByCategory('laptops'),
        ...getProductsByCategory('monitors')
    ];

    const shuffled = allProducts.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

const getProductsByCategory = (category) => {
    const products = {
        phones: [
            { name: 'Samsung galaxy s6', price: 360, category: 'phones' },
            { name: 'Nokia lumia 1520', price: 820, category: 'phones' },
            { name: 'Nexus 6', price: 650, category: 'phones' }
        ],
        laptops: [
            { name: 'MacBook air', price: 700, category: 'laptops' },
            { name: 'MacBook Pro', price: 1100, category: 'laptops' },
            { name: 'Dell i7 8gb', price: 700, category: 'laptops' }
        ],
        monitors: [
            { name: 'Apple monitor 24', price: 400, category: 'monitors' },
            { name: 'ASUS Full HD', price: 230, category: 'monitors' }
        ]
    };

    return products[category] || [];
};

export default {
    generateUsername,
    generatePassword,
    generateUser,
    generateCheckoutData,
    generateEmail,
    generatePhone,
    getRandomProduct,
    getRandomProducts
};
