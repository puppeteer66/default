var roleScout = {

  /** @param {Creep} creep **/
  run: function(creep) {

      if (creep.memory.targetRoom != creep.room.name) {
        creep.moveRoom(creep.memory.targetRoom);
      } else {
        let neighbourRooms = _.get(Memory, ['roomData', creep.room.name, 'exits']);
        _.forEach(neighbourRooms, function(neighbour) {
          if (_.get(Memory, ['roomData', neighbour]) === undefined) {
            creep.memory.targetRoom = neighbour;
          }
        });
        creep.leaveExit();
      }
  }
};

module.exports = roleScout;
