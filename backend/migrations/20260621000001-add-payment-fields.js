/**
 * Backfill payment-tracking fields on existing orders (Phase 2).
 * New documents get these via the Mongoose schema defaults; this covers rows
 * created before the schema change.
 */

module.exports = {
  async up(db) {
    await db.collection('orders').updateMany(
      { paymentStatus: { $exists: false } },
      { $set: { paymentStatus: 'unpaid' } }
    );
  },

  async down(db) {
    await db.collection('orders').updateMany({}, {
      $unset: {
        paymentStatus: '',
        paymentGateway: '',
        gatewayRef: '',
        paidAt: '',
        refundedAt: '',
        refundRef: '',
      },
    });
  },
};
