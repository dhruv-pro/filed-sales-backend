const Order = require("../models/Order");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Visit = require("../models/Visit");

exports.createOrder = async (req, res) => {
  try {
    const { customer, visit, items } = req.body;

    const customerExists = await Customer.findById(customer);

    if (!customerExists) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const visitExists = await Visit.findById(visit);

    if (!visitExists) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.productName} stock insufficient`,
        });
      }

      const subtotal = product.price * item.quantity;

      totalAmount += subtotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        subtotal,
      });

      product.stock = product.stock - item.quantity;

      await product.save();
    }

    const order = await Order.create({
      employee: req.user._id,
      customer,
      visit,
      orderNumber: "ORD" + Date.now(),
      items: orderItems,
      totalAmount,
    });

    visitExists.orderCreated = true;
    visitExists.visitStatus = "completed";
    visitExists.visitOutcome = "order-created";
    visitExists.checkOutTime = new Date();

    await visitExists.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "customerName")
      .populate("employee", "firstName lastName")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: req.body.orderStatus,
      },
      {
        new: true,
      },
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
