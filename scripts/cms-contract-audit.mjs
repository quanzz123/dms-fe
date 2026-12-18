import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const expectIncludes = (path, text) => {
  assert.ok(read(path).includes(text), `${path} must include ${text}`);
};

const expectNotIncludes = (path, text) => {
  assert.ok(!read(path).includes(text), `${path} must not include ${text}`);
};

const statusFiles = [
  "src/features/brands/api/types.ts",
  "src/features/products/api/types.ts",
  "src/features/pickup-addresses/api/types.ts",
  "src/features/clubs/api/types.ts",
  "src/features/customers/api/types.ts",
  "src/features/users/api/types.ts",
];

for (const file of statusFiles) {
  expectIncludes(file, "INACTIVE: 'inactive'");
  expectIncludes(file, "ACTIVE: 'active'");
  expectNotIncludes(file, "INACTIVE: 0");
  expectNotIncludes(file, "ACTIVE: 1");
}

expectNotIncludes("src/features/products/schemas/product.ts", "z.uuid(");
expectIncludes("src/features/products/schemas/product.ts", "numericIdSchema");

const productTypes = read("src/features/products/api/types.ts");
for (const text of [
  "brandId: number;",
  "categoryId: number;",
  "pickupAddressId: number;",
  "mediaId: number;",
  "attributeValueIds: number[];",
  "brandId?: number;",
  "categoryId?: number;",
  "pickupAddressId?: number;",
]) {
  assert.ok(productTypes.includes(text), `products types must include ${text}`);
}

const brandTypes = read("src/features/brands/api/types.ts");
assert.ok(brandTypes.includes("logoMediaId?: number;"));
assert.ok(brandTypes.includes("bannerMediaId?: number;"));

const pickupTypes = read("src/features/pickup-addresses/api/types.ts");
for (const text of [
  "provinceId: number;",
  "districtId: number;",
  "wardId: number;",
]) {
  assert.ok(pickupTypes.includes(text), `pickup types must include ${text}`);
}

const orderTypes = read("src/features/orders/api/types.ts");
expectIncludes("src/features/orders/api/types.ts", "orderStatus: string;");
expectIncludes("src/features/orders/api/types.ts", "paymentStatus: string;");
assert.ok(
  orderTypes.includes(
    "paymentMethod?: 'cash' | 'bank_transfer' | 'COD' | 'BANKING';",
  ),
);

expectIncludes("src/features/orders/api/service.ts", "url: '/admin/orders'");
expectIncludes(
  "src/features/orders/api/service.ts",
  "url: `/admin/orders/${id}`",
);
expectIncludes(
  "src/features/brands/api/service.ts",
  "url: '/admin/media/upload'",
);
expectIncludes(
  "src/features/products/api/service.ts",
  "url: '/admin/media/upload-multiple'",
);

console.log("Marketplace CMS contract audit passed.");
