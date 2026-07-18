import os
import sys

# Ensure the root dir is in path to resolve relative imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from api.swarm.orchestrator import run_adaptive_session

# Mock highly visual and active student telemetry
mock_telemetry = {
    "interaction_count": 150,
    "reflection_time_avg": 2.5,
    "time_visual_content": 600,
    "time_text_content": 50,
    "quiz_score_visual": 90,
    "quiz_score_text": 30,
    "content_revisit_rate": 0.8,
    "avg_session_length": 1800,
    "navigation_jump_count": 25,
    "visual_text_ratio": 12.0,
    "theory_practice_ratio": 0.2
}

target = "Translation Lookaside Buffer"

if __name__ == "__main__":
    print(f"Testing Adaptive Session for: {target}")
    
    mock_pdf_text = "Virtual Memory is a crucial concept in OS. It uses Page Tables and a TLB (Translation Lookaside Buffer) to speed up address translation. The TLB caches recent translations. If a miss occurs, a page walk happens."
    
    try:
        result = run_adaptive_session(
            telemetry_data=mock_telemetry,
            target_topic=target,
            pdf_text=mock_pdf_text
        )
        
        print("\n--- Final Synthesized Module ---")
        if result["status"] == "success":
            import json
            print(json.dumps(result["personalized_content"], indent=2))
        else:
            print("Error during swarm execution:", result)
    except Exception as e:
        print(f"Error during swarm execution: {e}")
