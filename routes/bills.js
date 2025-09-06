import express from 'express';
import { body, validationResult } from 'express-validator';
import { supabaseAdmin } from '../config/supabase.js';
import { requireAuth, checkSubscription } from '../middleware/auth.js';

const router = express.Router();

// Get all bills for authenticated user
router.get('/', requireAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, category, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('bills')
      .select('*')
      .eq('user_id', req.user.id)
      .order('bill_date', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    if (startDate) {
      query = query.gte('bill_date', startDate);
    }

    if (endDate) {
      query = query.lte('bill_date', endDate);
    }

    const { data: bills, error, count } = await query;

    if (error) {
      console.error('Error fetching bills:', error);
      return res.status(500).json({
        error: 'Failed to fetch bills',
        message: 'Database error',
      });
    }

    res.json({
      bills: bills || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        pages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch bills',
    });
  }
});

// Get bill by ID
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: bill, error } = await supabaseAdmin
      .from('bills')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !bill) {
      return res.status(404).json({
        error: 'Bill Not Found',
        message: 'Bill not found or access denied',
      });
    }

    res.json(bill);
  } catch (error) {
    console.error('Get bill error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch bill',
    });
  }
});

// Create new bill
router.post('/', requireAuth, checkSubscription('free'), [
  body('merchantName').trim().isLength({ min: 1 }).withMessage('Merchant name is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('billDate').isISO8601().withMessage('Valid date is required'),
  body('category').optional().isIn(['groceries', 'electronics', 'clothing', 'restaurants', 'online', 'home', 'other']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    const {
      merchantName,
      amount,
      currency = 'INR',
      category = 'other',
      billDate,
      itemsCount = 1,
      imageUrl,
      ocrData,
    } = req.body;

    const { data: bill, error } = await supabaseAdmin
      .from('bills')
      .insert({
        user_id: req.user.id,
        merchant_name: merchantName,
        amount: parseFloat(amount),
        currency,
        category,
        bill_date: billDate,
        items_count: parseInt(itemsCount),
        image_url: imageUrl,
        ocr_data: ocrData,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating bill:', error);
      return res.status(500).json({
        error: 'Failed to create bill',
        message: 'Database error',
      });
    }

    res.status(201).json({
      message: 'Bill created successfully',
      bill,
    });
  } catch (error) {
    console.error('Create bill error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create bill',
    });
  }
});

// Update bill
router.put('/:id', requireAuth, [
  body('merchantName').optional().trim().isLength({ min: 1 }),
  body('amount').optional().isNumeric(),
  body('billDate').optional().isISO8601(),
  body('category').optional().isIn(['groceries', 'electronics', 'clothing', 'restaurants', 'online', 'home', 'other']),
], async (req, res) => {
  try {
    const { id } = req.params;
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    // Check if bill exists and belongs to user
    const { data: existingBill, error: checkError } = await supabaseAdmin
      .from('bills')
      .select('id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (checkError || !existingBill) {
      return res.status(404).json({
        error: 'Bill Not Found',
        message: 'Bill not found or access denied',
      });
    }

    const {
      merchantName,
      amount,
      currency,
      category,
      billDate,
      itemsCount,
      imageUrl,
      ocrData,
    } = req.body;

    const updateData = {};
    if (merchantName) updateData.merchant_name = merchantName;
    if (amount) updateData.amount = parseFloat(amount);
    if (currency) updateData.currency = currency;
    if (category) updateData.category = category;
    if (billDate) updateData.bill_date = billDate;
    if (itemsCount) updateData.items_count = parseInt(itemsCount);
    if (imageUrl) updateData.image_url = imageUrl;
    if (ocrData) updateData.ocr_data = ocrData;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No Updates',
        message: 'No valid fields to update',
      });
    }

    const { data: updatedBill, error } = await supabaseAdmin
      .from('bills')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating bill:', error);
      return res.status(500).json({
        error: 'Update Failed',
        message: 'Failed to update bill',
      });
    }

    res.json({
      message: 'Bill updated successfully',
      bill: updatedBill,
    });
  } catch (error) {
    console.error('Update bill error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update bill',
    });
  }
});

// Delete bill
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('bills')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      console.error('Error deleting bill:', error);
      return res.status(500).json({
        error: 'Delete Failed',
        message: 'Failed to delete bill',
      });
    }

    res.json({
      message: 'Bill deleted successfully',
    });
  } catch (error) {
    console.error('Delete bill error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete bill',
    });
  }
});

// Get bill statistics
router.get('/stats/overview', requireAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = supabaseAdmin
      .from('bills')
      .select('amount, category, bill_date')
      .eq('user_id', req.user.id);

    if (startDate) {
      query = query.gte('bill_date', startDate);
    }

    if (endDate) {
      query = query.lte('bill_date', endDate);
    }

    const { data: bills, error } = await query;

    if (error) {
      console.error('Error fetching bill stats:', error);
      return res.status(500).json({
        error: 'Failed to fetch statistics',
        message: 'Database error',
      });
    }

    const totalBills = bills.length;
    const totalAmount = bills.reduce((sum, bill) => sum + parseFloat(bill.amount), 0);
    const totalItems = bills.reduce((sum, bill) => sum + (bill.items_count || 1), 0);

    // Category breakdown
    const categoryStats = bills.reduce((acc, bill) => {
      const category = bill.category || 'other';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    // Monthly breakdown
    const monthlyStats = bills.reduce((acc, bill) => {
      const month = new Date(bill.bill_date).toISOString().substring(0, 7);
      acc[month] = (acc[month] || 0) + parseFloat(bill.amount);
      return acc;
    }, {});

    res.json({
      totalBills,
      totalAmount,
      totalItems,
      averageAmount: totalBills > 0 ? totalAmount / totalBills : 0,
      categoryStats,
      monthlyStats,
    });
  } catch (error) {
    console.error('Get bill stats error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch statistics',
    });
  }
});

// Bulk operations
router.post('/bulk', requireAuth, checkSubscription('basic'), [
  body('bills').isArray().withMessage('Bills must be an array'),
  body('bills.*.merchantName').trim().isLength({ min: 1 }),
  body('bills.*.amount').isNumeric(),
  body('bills.*.billDate').isISO8601(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: errors.array()[0].msg,
        details: errors.array(),
      });
    }

    const { bills } = req.body;

    const billsData = bills.map(bill => ({
      user_id: req.user.id,
      merchant_name: bill.merchantName,
      amount: parseFloat(bill.amount),
      currency: bill.currency || 'INR',
      category: bill.category || 'other',
      bill_date: bill.billDate,
      items_count: parseInt(bill.itemsCount) || 1,
      image_url: bill.imageUrl,
      ocr_data: bill.ocrData,
    }));

    const { data: createdBills, error } = await supabaseAdmin
      .from('bills')
      .insert(billsData)
      .select();

    if (error) {
      console.error('Error creating bulk bills:', error);
      return res.status(500).json({
        error: 'Failed to create bills',
        message: 'Database error',
      });
    }

    res.status(201).json({
      message: `${createdBills.length} bills created successfully`,
      bills: createdBills,
    });
  } catch (error) {
    console.error('Bulk create bills error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create bills',
    });
  }
});

export default router;
