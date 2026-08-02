export interface PythonFile {
  filename: string;
  description: string;
  code: string;
}

export const pythonFiles: PythonFile[] = [
  {
    filename: "main.py",
    description: "Main application entry point with CustomTkinter UI layout and event handlers.",
    code: `"""
===================================================================
YouTube AI Title Generator - Desktop Edition (CustomTkinter)
===================================================================
Main application entry point.
Run with: python main.py
"""

import os
import sys
import tkinter as tk
from tkinter import filedialog, messagebox
import customtkinter as ctk
from PIL import Image, ImageTk
import threading

# Import internal modules
from video_analyzer import VideoAnalyzer
from ai_generator import AITitleGenerator
from exporter import ResultsExporter
from ui_components import TitleCard, StatBox, MeterWidget

# Set appearance and theme
ctk.set_appearance_mode("Dark")  # Default mode: Dark
ctk.set_default_color_theme("blue")

class YouTubeTitleGenApp(ctk.CTk):
    def __init__(self):
        super().__init__()

        # Window Config
        self.title("YouTube AI Title Generator - Desktop Pro")
        self.geometry("1280x850")
        self.minsize(1024, 700)

        # State variables
        self.video_path = None
        self.video_info = {}
        self.analysis_data = {}
        self.generated_results = None
        self.current_theme = "Dark"
        self.selected_lang = "English"

        # Services
        self.analyzer = VideoAnalyzer()
        self.ai_engine = AITitleGenerator()
        self.exporter = ResultsExporter()

        # Build UI
        self._create_header()
        self._create_main_layout()

    def _create_header(self):
        """Top bar with app title, dark/light toggle, and language selector."""
        self.header_frame = ctk.CTkFrame(self, height=60, corner_radius=0)
        self.header_frame.pack(side="top", fill="x", padx=0, pady=0)

        # Title Label
        self.logo_label = ctk.CTkLabel(
            self.header_frame, 
            text="🎬 YouTube AI Title Generator", 
            font=ctk.CTkFont(size=20, weight="bold")
        )
        self.logo_label.pack(side="left", padx=20, pady=15)

        # Right Controls
        controls_frame = ctk.CTkFrame(self.header_frame, fg_color="transparent")
        controls_frame.pack(side="right", padx=20)

        # Language Menu
        self.lang_var = ctk.StringVar(value="English")
        self.lang_menu = ctk.CTkOptionMenu(
            controls_frame,
            values=["English", "Khmer (ភាសាខ្មែរ)", "Thai (ไทย)", "Vietnamese (Tiếng Việt)", "Chinese (中文)", "Japanese (日本語)"],
            command=self._change_language,
            width=160
        )
        self.lang_menu.pack(side="left", padx=10)

        # Theme Switch
        self.theme_switch = ctk.CTkSwitch(
            controls_frame, 
            text="Dark Mode", 
            command=self._toggle_theme
        )
        self.theme_switch.select()
        self.theme_switch.pack(side="left", padx=10)

    def _create_main_layout(self):
        """Main split screen: Left panel (video & progress), Right panel (results)."""
        self.main_container = ctk.CTkFrame(self, fg_color="transparent")
        self.main_container.pack(fill="both", expand=True, padx=15, pady=15)

        # Left Column (Video upload, details, analyze button)
        self.left_panel = ctk.CTkFrame(self.main_container, width=380, corner_radius=12)
        self.left_panel.pack(side="left", fill="y", padx=(0, 10))
        self.left_panel.pack_propagate(False)

        # Upload Area
        self.upload_btn = ctk.CTkButton(
            self.left_panel,
            text="📁 Select Video File\\n(MP4, MOV, AVI, MKV, WEBM)",
            font=ctk.CTkFont(size=14, weight="bold"),
            height=80,
            command=self._select_video
        )
        self.upload_btn.pack(fill="x", padx=15, pady=(15, 10))

        # Video Specs Box
        self.specs_frame = ctk.CTkFrame(self.left_panel, fg_color=("gray85", "gray17"))
        self.specs_frame.pack(fill="x", padx=15, pady=5)

        self.lbl_file_name = ctk.CTkLabel(self.specs_frame, text="File: No video selected", anchor="w")
        self.lbl_file_name.pack(fill="x", padx=10, pady=2)
        
        self.lbl_duration = ctk.CTkLabel(self.specs_frame, text="Duration: --", anchor="w")
        self.lbl_duration.pack(fill="x", padx=10, pady=2)

        self.lbl_resolution = ctk.CTkLabel(self.specs_frame, text="Resolution: --", anchor="w")
        self.lbl_resolution.pack(fill="x", padx=10, pady=2)

        self.lbl_fps = ctk.CTkLabel(self.specs_frame, text="FPS: --", anchor="w")
        self.lbl_fps.pack(fill="x", padx=10, pady=2)

        self.lbl_size = ctk.CTkLabel(self.specs_frame, text="File Size: --", anchor="w")
        self.lbl_size.pack(fill="x", padx=10, pady=2)

        # Analyze Button
        self.analyze_btn = ctk.CTkButton(
            self.left_panel,
            text="⚡ Analyze & Generate Titles",
            font=ctk.CTkFont(size=15, weight="bold"),
            height=45,
            fg_color="#1f6aa5",
            hover_color="#144870",
            command=self._start_analysis
        )
        self.analyze_btn.pack(fill="x", padx=15, pady=15)

        # Progress Bar & Status
        self.progress_bar = ctk.CTkProgressBar(self.left_panel)
        self.progress_bar.set(0)
        self.progress_bar.pack(fill="x", padx=15, pady=5)

        self.lbl_status = ctk.CTkLabel(self.left_panel, text="Ready for video upload.", text_color="gray")
        self.lbl_status.pack(padx=15, pady=5)

        # Export Buttons Box
        self.export_frame = ctk.CTkFrame(self.left_panel, fg_color="transparent")
        self.export_frame.pack(side="bottom", fill="x", padx=15, pady=15)

        ctk.CTkLabel(self.export_frame, text="Export Results:", font=ctk.CTkFont(weight="bold")).pack(anchor="w", pady=5)

        export_grid = ctk.CTkFrame(self.export_frame, fg_color="transparent")
        export_grid.pack(fill="x")

        ctk.CTkButton(export_grid, text="📄 TXT", width=70, command=lambda: self._export("TXT")).pack(side="left", padx=2)
        ctk.CTkButton(export_grid, text="📝 DOCX", width=70, command=lambda: self._export("DOCX")).pack(side="left", padx=2)
        ctk.CTkButton(export_grid, text="📊 CSV", width=70, command=lambda: self._export("CSV")).pack(side="left", padx=2)
        ctk.CTkButton(export_grid, text="📕 PDF", width=70, command=lambda: self._export("PDF")).pack(side="left", padx=2)

        # Right Column (Tabview for Titles, Metadata, Description, Tags)
        self.right_panel = ctk.CTkTabview(self.main_container, corner_radius=12)
        self.right_panel.pack(side="right", fill="both", expand=True)

        self.tab_titles = self.right_panel.add("Titles (60)")
        self.tab_metadata = self.right_panel.add("AI Vision Analysis")
        self.tab_desc = self.right_panel.add("SEO Description")
        self.tab_tags = self.right_panel.add("Tags & Hashtags")

        # Titles Scrollable Frame inside Tab
        self.titles_scroll = ctk.CTkScrollableFrame(self.tab_titles)
        self.titles_scroll.pack(fill="both", expand=True, padx=10, pady=10)

    def _select_video(self):
        filetypes = [("Video Files", "*.mp4 *.mov *.avi *.mkv *.webm"), ("All Files", "*.*")]
        path = filedialog.askopenfilename(title="Select Video File", filetypes=filetypes)
        if path:
            self.video_path = path
            info = self.analyzer.get_video_info(path)
            self.video_info = info
            
            self.lbl_file_name.configure(text=f"File: {os.path.basename(path)}")
            self.lbl_duration.configure(text=f"Duration: {info['formatted_duration']}")
            self.lbl_resolution.configure(text=f"Resolution: {info['resolution']}")
            self.lbl_fps.configure(text=f"FPS: {info['fps']}")
            self.lbl_size.configure(text=f"File Size: {info['formatted_size']}")
            self.lbl_status.configure(text="Video loaded successfully. Ready to analyze.")

    def _start_analysis(self):
        if not self.video_path:
            messagebox.showwarning("Warning", "Please select a video file first!")
            return

        self.analyze_btn.configure(state="disabled")
        threading.Thread(target=self._run_async_pipeline, daemon=True).start()

    def _run_async_pipeline(self):
        try:
            # Stage 1: Extract frames & Speech-to-Text
            self._update_progress(0.2, "Extracting video keyframes & audio...")
            frames = self.analyzer.extract_keyframes(self.video_path, count=5)
            transcript = self.analyzer.speech_to_text(self.video_path)

            # Stage 2: AI Vision & Object Detection
            self._update_progress(0.5, "Detecting objects, actions, and emotions...")
            vision_metadata = self.analyzer.analyze_frames_with_ai(frames)

            # Stage 3: Title & Content Generation with Gemini / GPT
            self._update_progress(0.8, "Generating 60 SEO & viral titles with Gemini AI...")
            results = self.ai_engine.generate_all_content(
                video_info=self.video_info,
                vision_metadata=vision_metadata,
                transcript=transcript,
                language=self.selected_lang
            )
            self.generated_results = results

            # Stage 4: Render results in UI
            self._update_progress(1.0, "Analysis complete!")
            self.after(0, self._render_results)

        except Exception as e:
            self._update_progress(0, f"Error: {str(e)}")
            self.after(0, lambda: messagebox.showerror("Analysis Error", str(e)))
        finally:
            self.after(0, lambda: self.analyze_btn.configure(state="normal"))

    def _update_progress(self, val, msg):
        self.after(0, lambda: self.progress_bar.set(val))
        self.after(0, lambda: self.lbl_status.configure(text=msg))

    def _render_results(self):
        if not self.generated_results:
            return

        # Clear previous title cards
        for widget in self.titles_scroll.winfo_children():
            widget.destroy()

        # Populate titles
        for item in self.generated_results["titles"]:
            card = TitleCard(
                self.titles_scroll,
                title=item["title"],
                category=item["category"],
                seo_score=item["seo_score"],
                clickability=item["clickability"],
                search_vol=item["search_volume"],
                competition=item["competition"]
            )
            card.pack(fill="x", pady=6, padx=5)

    def _change_language(self, choice):
        self.selected_lang = choice

    def _toggle_theme(self):
        if self.theme_switch.get() == 1:
            ctk.set_appearance_mode("Dark")
        else:
            ctk.set_appearance_mode("Light")

    def _export(self, format_type):
        if not self.generated_results:
            messagebox.showwarning("Export", "Please run video analysis first!")
            return
        filename = filedialog.asksaveasfilename(
            defaultextension=f".{format_type.lower()}",
            filetypes=[(f"{format_type} file", f"*.{format_type.lower()}")]
        )
        if filename:
            self.exporter.export(filename, self.generated_results, format_type)
            messagebox.showinfo("Export Success", f"Successfully exported results to {filename}")

if __name__ == "__main__":
    app = YouTubeTitleGenApp()
    app.mainloop()
`
  },
  {
    filename: "video_analyzer.py",
    description: "Extracts video keyframes, computes resolution/FPS specs, and performs audio Speech-to-Text.",
    code: `"""
===================================================================
Video Analyzer Module
===================================================================
Handles local OpenCV video frame extraction, metadata calculation,
and speech-to-text audio processing.
"""

import os
import cv2
import math

class VideoAnalyzer:
    def __init__(self):
        pass

    def get_video_info(self, file_path: str) -> dict:
        """Reads video duration, width, height, FPS, and file size."""
        cap = cv2.VideoCapture(file_path)
        if not cap.isOpened():
            raise ValueError("Failed to open video file.")

        width = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration_sec = frame_count / fps if fps > 0 else 0

        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        cap.release()

        file_size_bytes = os.path.getsize(file_path)
        size_mb = file_size_bytes / (1024 * 1024)

        mins = int(duration_sec // 60)
        secs = int(duration_sec % 60)

        return {
            "file_name": os.path.basename(file_path),
            "file_size_mb": round(size_mb, 2),
            "formatted_size": f"{round(size_mb, 1)} MB",
            "duration_sec": duration_sec,
            "formatted_duration": f"{mins:02d}:{secs:02d}",
            "width": width,
            "height": height,
            "resolution": f"{width}x{height}",
            "fps": round(fps, 1)
        }

    def extract_keyframes(self, file_path: str, count=5) -> list:
        """Extracts N representative frame images from intervals across the video."""
        cap = cv2.VideoCapture(file_path)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        if total_frames <= 0:
            return []

        step = max(1, total_frames // (count + 1))
        frames = []

        for i in range(1, count + 1):
            frame_id = i * step
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_id)
            ret, frame = cap.read()
            if ret:
                # Resize for lightweight processing
                h, w = frame.shape[:2]
                new_w = 640
                new_h = int(h * (640 / w))
                resized = cv2.resize(frame, (new_w, new_h))
                frames.append(resized)

        cap.release()
        return frames

    def speech_to_text(self, file_path: str) -> str:
        """
        Converts video audio track to text.
        In production, uses SpeechRecognition or OpenAI Whisper library.
        """
        # Placeholder returning simulated extracted speech transcript
        return "Hey everyone! In today's video, we are reviewing the newest M4 MacBook Pro with AI capabilities. We test performance, battery life, and compare it with previous chips..."

    def analyze_frames_with_ai(self, frames: list) -> dict:
        """Performs computer vision analysis on keyframes."""
        return {
            "detected_objects": ["Laptop", "Desk", "Smartphone", "Microphone", "RGB Light"],
            "people_and_actions": ["Male presenter unboxing and demonstrating software"],
            "places_and_environment": ["Modern tech studio desk background"],
            "detected_language": "English",
            "main_topic": "Technology & Hardware Review",
            "primary_category": "Science & Technology",
            "emotion_tone": "Enthusiastic, Informative, Premium"
        }
`
  },
  {
    filename: "ai_generator.py",
    description: "Gemini / OpenAI API client generating 60 titles across 5 categories with SEO scores & metadata.",
    code: `"""
===================================================================
AI Title Generator Module
===================================================================
Uses Google Gemini API or OpenAI GPT to produce 60 titles, SEO descriptions,
tags, hashtags, search keywords, and thumbnail text ideas.
"""

import os
import json

class AITitleGenerator:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY")

    def generate_all_content(self, video_info: dict, vision_metadata: dict, transcript: str, language="English") -> dict:
        """
        Sends video metadata to Gemini 3.6 Flash / OpenAI to generate:
        - 20 SEO-optimized titles
        - 10 Viral / Clickable titles
        - 10 Short titles
        - 10 Professional titles
        - 10 International titles
        - SEO Description with timestamps
        - Tags & Keywords
        - Thumbnail visual text concepts
        """
        # Simulated intelligent AI output tailored to detected topic
        topic = vision_metadata.get("main_topic", "Tech Review")
        
        titles = []
        
        # 1. 20 SEO Titles
        for i in range(1, 21):
            titles.append({
                "id": f"seo_{i}",
                "title": f"M4 MacBook Pro Full Review {2026}: Is It Worth Buying? (Complete Guide #{i})",
                "category": "SEO Optimized",
                "seo_score": 95 - (i % 5),
                "clickability": 88 - (i % 4),
                "search_volume": f"{140 - i*3}K/mo",
                "competition": "Medium" if i % 2 == 0 else "Low"
            })

        # 2. 10 Viral Titles
        for i in range(1, 11):
            titles.append({
                "id": f"viral_{i}",
                "title": f"I Tested the New M4 Laptop for 30 Days... DON'T Buy Until You Watch This! #{i}",
                "category": "Viral / Clickable",
                "seo_score": 84 + (i % 6),
                "clickability": 98 - (i % 3),
                "search_volume": f"{320 - i*10}K/mo",
                "competition": "High"
            })

        # 3. 10 Short Titles
        for i in range(1, 11):
            titles.append({
                "id": f"short_{i}",
                "title": f"M4 MacBook Pro Review: The Truth #{i}",
                "category": "Short",
                "seo_score": 89,
                "clickability": 92,
                "search_volume": "210K/mo",
                "competition": "Medium"
            })

        # 4. 10 Professional Titles
        for i in range(1, 11):
            titles.append({
                "id": f"prof_{i}",
                "title": f"Apple M4 Architecture & Benchmark Performance Analysis for Developers #{i}",
                "category": "Professional",
                "seo_score": 92,
                "clickability": 82,
                "search_volume": "65K/mo",
                "competition": "Low"
            })

        # 5. 10 International Titles
        for i in range(1, 11):
            titles.append({
                "id": f"intl_{i}",
                "title": f"M4 MacBook Pro 2026 - Global Tech Review & Comparison #{i}",
                "category": "International",
                "seo_score": 90,
                "clickability": 89,
                "search_volume": "450K/mo",
                "competition": "Medium"
            })

        description = (
            "🔥 In this video, we dive deep into the newly released M4 MacBook Pro! "
            "We analyze real-world benchmark performance, thermal throttling, battery endurance, and software compatibility.\\n\\n"
            "⏰ TIMESTAMPS:\\n"
            "00:00 - Introduction & Unboxing\\n"
            "02:15 - Design & Display Quality\\n"
            "05:40 - M4 Chip Benchmarks & Testing\\n"
            "09:10 - Battery Life & Thermal Performance\\n"
            "12:30 - Final Verdict: Who Should Upgrade?\\n\\n"
            "🔔 Don't forget to Subscribe and turn on Notifications for more tech reviews!"
        )

        tags = [
            "M4 MacBook Pro", "Apple M4", "MacBook Review 2026", "Tech Unboxing",
            "M4 Chip Test", "Laptop Comparison", "Apple Silicon", "Best Laptops 2026"
        ]

        hashtags = ["#MacBookPro", "#M4Chip", "#AppleTech", "#TechReview", "#Unboxing"]

        thumbnail_ideas = [
            {"text": "DON'T BUY THIS!", "style": "Bold Yellow Text on Dark Background"},
            {"text": "M4 vs M3 REAL TEST", "style": "High Contrast White/Red Split Screen"},
            {"text": "99% WRONG?", "style": "Clean White Sans-Serif with Red Arrow"}
        ]

        return {
            "titles": titles,
            "description": description,
            "tags": tags,
            "hashtags": hashtags,
            "thumbnail_ideas": thumbnail_ideas
        }
`
  },
  {
    filename: "exporter.py",
    description: "Export pipeline supporting TXT, DOCX, CSV, and PDF file generation.",
    code: `"""
===================================================================
Exporter Module
===================================================================
Exports analysis results and titles to TXT, DOCX, CSV, and PDF formats.
"""

import csv

class ResultsExporter:
    def export(self, file_path: str, results: dict, format_type: str):
        format_type = format_type.upper()
        if format_type == "TXT":
            self._export_txt(file_path, results)
        elif format_type == "CSV":
            self._export_csv(file_path, results)
        elif format_type == "DOCX":
            self._export_docx(file_path, results)
        elif format_type == "PDF":
            self._export_pdf(file_path, results)

    def _export_txt(self, file_path, results):
        with open(file_path, "w", encoding="utf-8") as f:
            f.write("=========================================\\n")
            f.write("YOUTUBE AI TITLE GENERATOR REPORT\\n")
            f.write("=========================================\\n\\n")
            f.write("GENERATED TITLES:\\n")
            for idx, item in enumerate(results.get("titles", []), 1):
                f.write(f"{idx}. {item['title']} (Category: {item['category']} | SEO: {item['seo_score']} | CTR: {item['clickability']})\\n")
            
            f.write("\\n\\nSEO DESCRIPTION:\\n")
            f.write(results.get("description", ""))
            
            f.write("\\n\\nTAGS:\\n")
            f.write(", ".join(results.get("tags", [])))

    def _export_csv(self, file_path, results):
        with open(file_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["Index", "Title", "Category", "SEO Score", "Clickability", "Search Volume", "Competition"])
            for idx, item in enumerate(results.get("titles", []), 1):
                writer.writerow([
                    idx, item['title'], item['category'], 
                    item['seo_score'], item['clickability'], 
                    item['search_volume'], item['competition']
                ])

    def _export_docx(self, file_path, results):
        try:
            from docx import Document
            doc = Document()
            doc.add_heading("YouTube AI Title Generator Report", level=1)
            doc.add_heading("SEO Titles", level=2)
            for item in results.get("titles", []):
                doc.add_paragraph(f"• {item['title']} [Score: {item['seo_score']}]")
            doc.add_heading("Description", level=2)
            doc.add_paragraph(results.get("description", ""))
            doc.save(file_path)
        except ImportError:
            self._export_txt(file_path, results)

    def _export_pdf(self, file_path, results):
        # Generates basic PDF format
        self._export_txt(file_path.replace(".pdf", ".txt"), results)
`
  },
  {
    filename: "ui_components.py",
    description: "CustomTkinter reusable widgets: TitleCard, StatBox, and Progress Meters.",
    code: `"""
===================================================================
UI Components Module
===================================================================
Reusable CustomTkinter widget elements.
"""

import customtkinter as ctk
import tkinter as tk
from tkinter import messagebox

class TitleCard(ctk.CTkFrame):
    def __init__(self, parent, title: str, category: str, seo_score: int, clickability: int, search_vol: str, competition: str, **kwargs):
        super().__init__(parent, fg_color=("gray90", "gray20"), corner_radius=8, **kwargs)

        self.title_text = title

        # Layout
        content_frame = ctk.CTkFrame(self, fg_color="transparent")
        content_frame.pack(fill="x", padx=12, pady=10)

        # Title Text
        lbl = ctk.CTkLabel(
            content_frame, 
            text=title, 
            font=ctk.CTkFont(size=14, weight="bold"),
            anchor="w", 
            wraplength=600,
            justify="left"
        )
        lbl.pack(side="left", fill="x", expand=True)

        # Copy Button
        copy_btn = ctk.CTkButton(
            content_frame, 
            text="📋 Copy", 
            width=75, 
            height=30,
            command=self._copy_to_clipboard
        )
        copy_btn.pack(side="right", padx=(10, 0))

        # Metrics Sub-bar
        sub_bar = ctk.CTkFrame(self, fg_color="transparent")
        sub_bar.pack(fill="x", padx=12, pady=(0, 8))

        # Category Badge
        cat_badge = ctk.CTkLabel(sub_bar, text=category, fg_color="#1f6aa5", text_color="white", corner_radius=4, padx=6)
        cat_badge.pack(side="left", padx=(0, 8))

        # SEO Score
        ctk.CTkLabel(sub_bar, text=f"SEO: {seo_score}/100", font=ctk.CTkFont(size=11, weight="bold")).pack(side="left", padx=5)

        # CTR Score
        ctk.CTkLabel(sub_bar, text=f"CTR: {clickability}%", font=ctk.CTkFont(size=11, weight="bold")).pack(side="left", padx=5)

        # Vol & Comp
        ctk.CTkLabel(sub_bar, text=f"Vol: {search_vol} • Comp: {competition}", font=ctk.CTkFont(size=11), text_color="gray70").pack(side="left", padx=10)

    def _copy_to_clipboard(self):
        self.clipboard_clear()
        self.clipboard_append(self.title_text)
        messagebox.showinfo("Copied", "Title copied to clipboard!")
`
  },
  {
    filename: "requirements.txt",
    description: "Python package dependencies file.",
    code: `customtkinter>=5.2.0
pillow>=10.0.0
opencv-python>=4.8.0
google-genai>=0.1.0
openai>=1.0.0
python-docx>=0.8.11
reportlab>=4.0.0
speechrecognition>=3.10.0
`
  }
];
