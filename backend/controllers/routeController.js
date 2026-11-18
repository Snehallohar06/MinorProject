import Route from '../models/Route.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// POST /api/routes
export const createRoute = async (req, res) => {
  try {
    const { routeNumber, routeName, startPoint, endPoint, busId, stops, operatingHours } = req.body;
    if (!routeNumber || !routeName || !startPoint) return errorResponse(res, 400, 'Route number, name, and start point are required.');
    const existing = await Route.findOne({ routeNumber });
    if (existing) return errorResponse(res, 409, `Route ${routeNumber} already exists.`);
    const route = await Route.create({ routeNumber, routeName, startPoint, endPoint: endPoint || 'MIT-VPU Campus', busId: busId || '', stops: stops || [], totalStops: stops ? stops.length : 0, operatingHours: operatingHours || '07:00 AM – 08:30 AM' });
    return successResponse(res, 201, 'Route created successfully.', route);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/routes
export const getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find({}).sort({ routeNumber: 1 });
    return successResponse(res, 200, 'Routes fetched.', routes);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/routes/:id
export const getRouteById = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) return errorResponse(res, 404, 'Route not found.');
    return successResponse(res, 200, 'Route fetched.', route);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// PUT /api/routes/:id
export const updateRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!route) return errorResponse(res, 404, 'Route not found.');
    return successResponse(res, 200, 'Route updated.', route);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
