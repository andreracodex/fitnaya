use printpdf::{BuiltinFont, Mm, PdfDocument};
use std::io::BufWriter;

use crate::{error::AppError, models::operations::TransactionRow};

/// Export transactions to CSV bytes.
pub fn export_transactions_csv(rows: &[TransactionRow]) -> Result<Vec<u8>, AppError> {
    let mut wtr = csv::Writer::from_writer(vec![]);
    wtr.write_record([
        "id",
        "user_id",
        "type",
        "discount_idr",
        "tax_idr",
        "service_fee_idr",
        "amount_idr",
        "method",
        "status",
        "created_at",
    ])
    .map_err(|e| AppError::Internal(e.to_string()))?;

    for r in rows {
        wtr.write_record([
            r.id.to_string(),
            r.user_id.to_string(),
            r.r#type.clone(),
            r.discount_idr.to_string(),
            r.tax_idr.to_string(),
            r.service_fee_idr.to_string(),
            r.amount_idr.to_string(),
            r.method.clone(),
            r.status.clone(),
            r.created_at.to_rfc3339(),
        ])
        .map_err(|e| AppError::Internal(e.to_string()))?;
    }

    wtr.into_inner().map_err(|e| AppError::Internal(e.to_string()))
}

/// Generate a single-page PDF invoice for a transaction.
pub fn generate_invoice_pdf(gym_name: &str, tx: &TransactionRow) -> Result<Vec<u8>, AppError> {
    let (doc, page1, layer1) = PdfDocument::new(
        format!("Invoice {}", tx.id),
        Mm(210.0),
        Mm(297.0),
        "Layer 1",
    );
    let layer = doc.get_page(page1).get_layer(layer1);
    let font = doc
        .add_builtin_font(BuiltinFont::Helvetica)
        .map_err(|e| AppError::Internal(e.to_string()))?;

    let lines = [
        format!("{gym_name} - Official Invoice"),
        format!("Invoice ID : {}", tx.id),
        format!("Type       : {}", tx.r#type),
        format!("Method     : {}", tx.method),
        format!("Status     : {}", tx.status),
        format!("Discount   : Rp {}", tx.discount_idr),
        format!("Tax (PPN)  : Rp {}", tx.tax_idr),
        format!("Service    : Rp {}", tx.service_fee_idr),
        format!("Total Paid : Rp {}", tx.amount_idr),
        format!("Date       : {}", tx.created_at.to_rfc3339()),
    ];

    for (idx, line) in lines.iter().enumerate() {
        let y = 270.0 - (idx as f32 * 8.0);
        layer.use_text(line, 11.0, Mm(20.0), Mm(y), &font);
    }

    let mut buf = BufWriter::new(Vec::new());
    doc.save(&mut buf)
        .map_err(|e| AppError::Internal(e.to_string()))?;
    buf.into_inner()
        .map_err(|e| AppError::Internal(e.to_string()))
}
