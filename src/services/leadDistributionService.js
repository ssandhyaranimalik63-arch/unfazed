import Lead from "../models/lead.js";
import Therapist from "../models/therapist.js";

// Distribute Lead to Therapist
export const distributeLead = async (leadId) => {
  try {
    const lead = await Lead.findById(leadId);

    if (!lead) {
      throw new Error("Lead not found");
    }

    // Find available therapists
    const therapists = await Therapist.find({
      isActive: true
    });

    if (therapists.length === 0) {
      throw new Error("No available therapists found");
    }

    // Select therapist with the least assigned leads
    let selectedTherapist = null;
    let minimumLeads = Infinity;

    for (const therapist of therapists) {
      const assignedLeads = await Lead.countDocuments({
        assignedTherapist: therapist._id
      });

      if (assignedLeads < minimumLeads) {
        minimumLeads = assignedLeads;
        selectedTherapist = therapist;
      }
    }

    // Assign lead
    lead.assignedTherapist = selectedTherapist._id;
    lead.status = "assigned";

    await lead.save();

    return {
      success: true,
      message: "Lead distributed successfully",
      therapistId: selectedTherapist._id
    };

  } catch (error) {
    throw new Error("Lead distribution failed: " + error.message);
  }
};