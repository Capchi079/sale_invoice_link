from odoo import models, fields, api
import json


class PurchaseOrderLine(models.Model):
    _inherit = "purchase.order.line"

    service_distribution = fields.Json(
        string="Service Distribution",
        help="Stores product-cost distribution as JSON"
    )
    total_service_value = fields.Float(string="Total Service Value")

    @api.onchange("total_service_value")
    def _onchange_total_service_value(self):
        """When the total service value changes, revalidate the JSON data."""
        for line in self:
            data = line.service_distribution or {}
            print(data)
            if isinstance(data, str):
                try:
                    data = json.loads(data)
                except Exception:
                    data = {}
            total = sum(float(v or 0.0) for v in data.values())
            if total != float(line.total_service_value or 0.0):
                # No blocking logic here, UI widget handles validation
                pass


class PurchaseOrder(models.Model):
    _inherit = "purchase.order"

    def button_confirm(self):
        res = super().button_confirm()
        for order in self:
            lines = order.order_line.filtered(
                lambda l: l.product_id.type == "service" and l.service_distribution
            )
            if not lines:
                continue
            parts = []
            for l in lines:
                dist = l.service_distribution or {}
                if isinstance(dist, str):
                    try:
                        dist = json.loads(dist)
                    except Exception:
                        dist = {}
                if dist:
                    items = []
                    for pid, amt in dist.items():
                        prod = self.env["product.product"].browse(int(pid))
                        name = prod.display_name
                        items.append(f"{name}: {amt:.2f}")
                    parts.append(f"Line {l.id} ({l.product_id.display_name}) -> {', '.join(items)}")
            if parts:
                order.message_post(body="<br/>".join(parts), subject="Service Value Distribution Summary")
        return res
