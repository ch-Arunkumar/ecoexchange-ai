const simulationEngine = require('../services/simulationEngine');

class SimulationController {
  async runSimulation(req, res) {
    try {
      const result = simulationEngine.runSimulation(req.body.scenario);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getNetwork(req, res) {
    try {
      const result = simulationEngine.runSimulation('current');
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
}

module.exports = new SimulationController();
