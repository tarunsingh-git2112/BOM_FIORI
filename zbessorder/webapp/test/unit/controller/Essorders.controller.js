/*global QUnit*/

sap.ui.define([
	"zbessorder/controller/Essorders.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Essorders Controller");

	QUnit.test("I should test the Essorders controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
