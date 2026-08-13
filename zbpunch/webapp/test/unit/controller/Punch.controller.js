/*global QUnit*/

sap.ui.define([
	"zbpunch/controller/Punch.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Punch Controller");

	QUnit.test("I should test the Punch controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
