/**
 * Convert all monetary values from floating-point rupees to integer NPR paisa
 * (1 NPR = 100 paisa, truncated). Affects products, carts, and orders.
 *
 * NOTE: Run exactly once on a database that still stores rupees. migrate-mongo's
 * changelog prevents re-application.
 */

const toPaisa = (field) => ({ $toInt: { $trunc: { $multiply: [field, 100] } } });
const fromPaisa = (field) => ({ $divide: [field, 100] });

const mapItems = (transform) => ({
  $map: {
    input: '$items',
    as: 'it',
    in: { $mergeObjects: ['$$it', { price: transform('$$it.price') }] },
  },
});

module.exports = {
  async up(db) {
    await db.collection('products').updateMany({}, [{ $set: { price: toPaisa('$price') } }]);

    await db.collection('carts').updateMany({}, [
      { $set: { totalAmount: toPaisa('$totalAmount'), items: mapItems(toPaisa) } },
    ]);

    await db.collection('orders').updateMany({}, [
      { $set: { totalAmount: toPaisa('$totalAmount'), items: mapItems(toPaisa) } },
    ]);
  },

  async down(db) {
    await db.collection('products').updateMany({}, [{ $set: { price: fromPaisa('$price') } }]);

    await db.collection('carts').updateMany({}, [
      { $set: { totalAmount: fromPaisa('$totalAmount'), items: mapItems(fromPaisa) } },
    ]);

    await db.collection('orders').updateMany({}, [
      { $set: { totalAmount: fromPaisa('$totalAmount'), items: mapItems(fromPaisa) } },
    ]);
  },
};
