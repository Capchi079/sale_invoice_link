/** @odoo-module **/

import { registry } from "@web/core/registry";
import { Component, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { standardFieldProps } from "@web/views/fields/standard_field_props";

export class ServiceDistributionWidget extends Component {
    setup() {
        this.rpc = useService("rpc");
        this.dialog = useService("dialog");
        this.notification = useService("notification");

        this.state = useState({
            data: this.parseJSON(this.props.value),
            total: this.props.record.data.total_service_value || 0,
        });
    }

    parseJSON(value) {
        try {
            return typeof value === "string" ? JSON.parse(value || "{}") : (value || {});
        } catch {
            return {};
        }
    }

    get sum() {
        return Object.values(this.state.data).reduce((a, b) => a + parseFloat(b || 0), 0);
    }

    // Open editable UI modal
    async openEditor() {
        const products = await this.rpc("/web/dataset/call_kw", {
            model: "product.product",
            method: "search_read",
            args: [[["purchase_ok", "=", true]], ["id", "display_name"]],
        });

        this.dialog.add(ServiceDistributionDialog, {
            products,
            total: this.state.total,
            data: { ...this.state.data },
            onSave: (newDist) => this.saveDistribution(newDist),
        });
    }

    async saveDistribution(newDist) {
        const sum = Object.values(newDist).reduce((a, b) => a + parseFloat(b || 0), 0);
        if (Math.abs(sum - this.state.total) > 0.001) {
            this.notification.add("Sum does not match total service value!", { type: "danger" });
            return;
        }
        await this.props.update(JSON.stringify(newDist));
        this.notification.add("Service distribution saved.", { type: "success" });
    }
}

ServiceDistributionWidget.template = "purchase_service_distribution.ServiceDistributionWidget";
ServiceDistributionWidget.props = { ...standardFieldProps };


// ------------------------------
// Modal dialog component
// ------------------------------
export class ServiceDistributionDialog extends Component {
    setup() {
        this.state = useState({
            rows: Object.entries(this.props.data).map(([id, val]) => ({
                id,
                amount: val,
            })),
        });
    }

    addRow(ev) {
        const pid = ev.target.value;
        if (!pid || this.state.rows.find((r) => r.id == pid)) return;
        this.state.rows.push({ id: pid, amount: 0 });
    }

    removeRow(pid) {
        this.state.rows = this.state.rows.filter((r) => r.id !== pid);
    }

    updateAmount(ev, pid) {
        const row = this.state.rows.find((r) => r.id === pid);
        if (row) row.amount = parseFloat(ev.target.value || 0);
    }

    get sum() {
        return this.state.rows.reduce((a, r) => a + parseFloat(r.amount || 0), 0);
    }

    save() {
        const out = {};
        this.state.rows.forEach((r) => (out[r.id] = parseFloat(r.amount || 0)));
        this.props.onSave(out);
        this.props.close();
    }
}

ServiceDistributionDialog.template = "purchase_service_distribution.ServiceDistributionDialog";

registry.category("fields").add("service_distribution", ServiceDistributionWidget);
