import { useState, useRef, useEffect } from "react";
import "./select.css";
import arrowLeft from "../assets/arrow.png";
import arrowRight from "../assets/arrow-right.png";

function Select({ options, icon, onChange, className, selected, onEmptyMessage }) {
	const containerRef = useRef(null);
	const [selectedOption, setSelectedOption] = useState({
		value: "",
		index: -1,
	});

	useEffect(() => {
		const scrollSelectedIntoView = () => {
      if (selected && options) {
				const index = options.findIndex((el) => el.value === selected);
				setSelectedOption({
					value: selected,
					index: index,
        });
			}
		};
		scrollSelectedIntoView();
  }, [selected, options]);
	
	useEffect(() => {
		const scrollElement = () => {
			containerRef?.current.querySelector(".option.selected")?.scrollIntoView({
				behavior: "smooth",
				block: "nearest", // 'nearest' is usually better for vertical dropdowns
				inline: "center",
			});
		};

    if (options) scrollElement();
  }, [selectedOption, options]);

  useEffect(() => {
    const unselectOption = () => {
      if (selected && options) {
        const index = options.findIndex((el) => el.value === selected);
				setSelectedOption({
					value: selected,
					index: index,
            });
      } else if (options) {
        setSelectedOption({value: "", index: -1});
      }
    }

    unselectOption();
	}, [options, selected])

	const handleMouseLeave = () => {
		// 1. Check if there is even a selection to scroll to
		if (!selectedOption || selectedOption.value === "") return;

		// 2. Find the selected element strictly within this component instance
		if (containerRef.current) {
			const selectedEl = containerRef.current.querySelector(".option.selected");

			if (selectedEl) {
				selectedEl.scrollIntoView({
					behavior: "smooth",
					block: "nearest", // 'nearest' is usually better for vertical dropdowns
					inline: "center",
				});
			}
		}
	};

	const handleArrowClick = (direction) => {
		if (!options || options.length === 0) return;

		let nextIndex = parseInt(selectedOption.index) + direction;

		// Optional: Wrap around logic
		// If you want it to stop at the ends, use:
		if (nextIndex < 0) nextIndex = 0;
		if (nextIndex >= options.length) nextIndex = options.length - 1;

		const nextOption = options[nextIndex];

		setSelectedOption({
			value: nextOption.value,
			index: nextIndex,
		});

		if (onChange) {
			onChange(nextOption.value);
		}
	};

	function handleOptionSelect(e) {
		const newValue = e.currentTarget.dataset.value;
		const newIndex = parseInt(e.currentTarget.dataset.index);

		setSelectedOption({
			value: newValue,
			index: newIndex,
		});

		if (onChange) {
			onChange(newValue);
		}
	}

	return (
		<>
			<div
				className={`select ${className}`}
				ref={containerRef}
				onMouseLeave={handleMouseLeave}
			>
				{icon ? <img className="icon" src={icon} /> : null}
				<img
					className="arrow"
					src={arrowLeft}
					onClick={() => handleArrowClick(-1)}
				/>
				<div className="options-ct">
					{(options && options.length == 0)
					&&
					<p>{onEmptyMessage}</p>}
					{options
						? options.map((option, index) => (
								<span
									data-value={option.value}
									data-index={index}
									key={option.value}
									onClick={handleOptionSelect}
									className={
										selectedOption.value === option.value
											? "option selected"
											: "option"
									}
								>
									{option.label}
								</span>
							))
						: null}
				</div>
				<img
					className="arrow"
					src={arrowRight}
					onClick={() => handleArrowClick(1)}
				/>
			</div>
		</>
	);
}

export default Select;
