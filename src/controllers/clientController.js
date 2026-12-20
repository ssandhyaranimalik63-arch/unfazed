import Client from "../models/client.js";

// Get all clients
export const getAllClients = async (req, res) => {
  try {
    const clients = await Client.find().select("-password");

    return res.status(200).json({
      success: true,
      count: clients.length,
      clients
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch clients",
      error: error.message
    });
  }
};

// Get client by ID
export const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .select("-password");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }

    return res.status(200).json({
      success: true,
      client
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch client",
      error: error.message
    });
  }
};

// Update client
export const updateClient = async (req, res) => {
  try {
    const { name, email } = req.body;

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { name, email },
      { new: true, runValidators: true }
    ).select("-password");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Client updated successfully",
      client
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update client",
      error: error.message
    });
  }
};