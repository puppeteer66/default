var roleMiner = {

    /** @param {Creep} creep **/
    run: function(creep) {
      if (creep.memory.containerPos[0] == creep.pos.x && creep.memory.containerPos[1] == creep.pos.y) {
        creep.harvestEnergy();
      } else {
        creep.moveTo(creep.memory.containerPos[0], creep.memory.containerPos[1]);
      }
    }
  };

module.exports = roleMiner;
