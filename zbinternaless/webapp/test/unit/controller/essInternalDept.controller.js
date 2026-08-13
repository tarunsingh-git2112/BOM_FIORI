/*global QUnit*/

sap.ui.define([
	"zbinternaless/controller/essInternalDept.controller"
], function (Controller) {
	"use strict";

	QUnit.module("essInternalDept Controller");

	QUnit.test("I should test the essInternalDept controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
