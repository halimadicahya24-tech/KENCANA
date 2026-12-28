"""
Live YOLOv8 Webcam Test for KENCANA E-Waste Classification.

Install dependencies:
    pip install ultralytics opencv-python

Run:
    python scripts/test_yolov8_live.py
    python scripts/test_yolov8_live.py --model yolov8s.pt --camera 0
"""

import argparse
import sys
import cv2
from ultralytics import YOLO

# Mapping beberapa kelas COCO bawaan YOLOv8 ke jalur KENCANA
KENCANA_EWASTE_MAP = {
    "cell phone": ("Barang Kecil (<1 kg)", "Kiosk Box", (46, 142, 62)),
    "remote": ("Barang Kecil (<1 kg)", "Kiosk Box", (46, 142, 62)),
    "mouse": ("Barang Kecil (<1 kg)", "Kiosk Box", (46, 142, 62)),
    "keyboard": ("Barang Kecil (<1 kg)", "Kiosk Box", (46, 142, 62)),
    "laptop": ("Elektronik Sedang/B3", "Kiosk / Drop Point", (0, 121, 107)),
    "tv": ("Barang Besar / B3", "Jemput Armada", (0, 96, 176)),
    "refrigerator": ("Barang Besar / B3", "Jemput Armada", (0, 96, 176)),
    "microwave": ("Barang Besar / B3", "Jemput Armada", (0, 96, 176)),
    "oven": ("Barang Besar / B3", "Jemput Armada", (0, 96, 176)),
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Live YOLOv8 webcam test for KENCANA")
    parser.add_argument(
        "--model",
        type=str,
        default="yolov8n.pt",
        help="Path atau nama model YOLOv8 (default: yolov8n.pt)",
    )
    parser.add_argument(
        "--camera",
        type=int,
        default=0,
        help="Index kamera laptop (default: 0)",
    )
    parser.add_argument(
        "--conf",
        type=float,
        default=0.45,
        help="Confidence threshold (default: 0.45)",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    print(f"Memuat model YOLOv8: {args.model} ...")
    model = YOLO(args.model)

    cap = cv2.VideoCapture(args.camera)
    if not cap.isOpened():
        print(f"Error: Tidak dapat membuka kamera index {args.camera}.", file=sys.stderr)
        sys.exit(1)

    print("Kamera aktif. Tekan 'q' atau 'ESC' pada jendela video untuk keluar.")

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Gagal membaca frame dari kamera.", file=sys.stderr)
                break

            results = model.predict(frame, conf=args.conf, verbose=False)
            annotated_frame = frame.copy()

            for box in results[0].boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                label_name = model.names[cls_id]
                x1, y1, x2, y2 = map(int, box.xyxy[0])

                if label_name in KENCANA_EWASTE_MAP:
                    kategori, jalur, color = KENCANA_EWASTE_MAP[label_name]
                    text = f"{label_name} ({conf:.0%}) -> {jalur}"
                else:
                    color = (140, 140, 140)
                    text = f"{label_name} ({conf:.0%})"

                cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), color, 2)
                (tw, th), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 2)
                cv2.rectangle(
                    annotated_frame,
                    (x1, max(0, y1 - th - 10)),
                    (x1 + tw + 8, y1),
                    color,
                    -1,
                )
                cv2.putText(
                    annotated_frame,
                    text,
                    (x1 + 4, max(15, y1 - 5)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.55,
                    (255, 255, 255),
                    2,
                )

            cv2.putText(
                annotated_frame,
                "KENCANA YOLOv8 Live Test | Tekan 'Q' untuk keluar",
                (12, 28),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (30, 142, 62),
                2,
            )

            cv2.imshow("KENCANA - YOLOv8 Live Camera", annotated_frame)
            key = cv2.waitKey(1) & 0xFF
            if key in (ord("q"), ord("Q"), 27):  # 'q' atau ESC
                break
    finally:
        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
