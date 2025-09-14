var roleUpgrader = {

    /** @param {Creep} creep **/
    run: function(creep) {

    creep.setGatheringStatus();

	    if(creep.memory.gathering) {
         creep.harvestEnergy();
       } else {
            if(creep.upgradeController(creep.room.controller) == ERR_NOT_IN_RANGE) {
                creep.moveTo(creep.room.controller, {visualizePathStyle: {stroke: '#ffffff'}});
            }
        }
	}
};

module.exports = roleUpgrader;
