{
    "name": "Purchase Service Value Distribution",
    "version": "17.0.1.0.0",
    "summary": "Distribute service cost across products with a custom widget",
    "author": "Capchi079",
    "depends": ["purchase", "mail", "product"],
    "data": [
        "security/ir.model.access.csv",
        "views/purchase_order_views.xml",
    ],
    "assets": {
        "web.assets_backend": [
            "purchase_service_distribution/static/src/components/service_distribution_widget/service_distribution_widget.js",
            "purchase_service_distribution/static/src/xml/service_distribution_templates.xml",
        ],
    },
    "installable": True,
    "application": False,
    "license": "LGPL-3",
}
