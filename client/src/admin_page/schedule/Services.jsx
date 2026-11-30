import { useEffect, useState } from "react";
import "./Services.css"
// <IMAGE IMPORTS =====================>
import scissors_img from "../assets/scissors.png";
// <===================================>

function Services({ dbServices, reset, services, setUpdatedServices}) {

    const handleServiceUpdate = (ev, index) => {
        const updatedService = document.getElementsByClassName("service")[index];
        const serviceName =
            updatedService.getElementsByClassName("name-input")[0].value;
        const servicePrice =
            updatedService.getElementsByClassName("price-input")[0].value;
        const serviceTime =
            updatedService.getElementsByClassName("time-input")[0].value;

        if (serviceName == "" && servicePrice == "" && serviceTime == "" && services.includes(index)) {
            const updatedServices = services.filter(el => el != index);
            setUpdatedServices(updatedServices);
        }
        else if (!services.includes(index)) {
            setUpdatedServices(prev => prev.concat(index))
        }

        setTimeout(null, 10);
    };

    useEffect(() => {
        const reset = () => {
            for (let el of document.getElementsByClassName("name-input"))
                el.value = "";

            for (let el of document.getElementsByClassName("price-input"))
                el.value = "";

            for (let el of document.getElementsByClassName("time-input"))
                el.value = "";
        }

        reset();
    }, [reset])

    return (
        <>
            <div className="service-details">
                <div className="title">
                    <img className="icon" src={scissors_img} />
                    <p>Detalii servicii</p>
                </div>
                {dbServices ? (
                    <div className="services">
                        {dbServices.map((service, index) => (
                            <div key={service.name} className={services.includes(index) ? "service new" : "service"}>
                                <div className="name">
                                    <p className="label">Denumire</p>
                                    <input
                                        className="name-input"
                                        placeholder={service.name}
                                        onChange={(ev) => handleServiceUpdate(ev, index)}
                                    ></input>
                                </div>
                                <div className="price">
                                    <p className="label">Preț</p>
                                    <input
                                        className="price-input"
                                        maxLength={3}
                                        placeholder={service.price}
                                        onChange={(ev) => handleServiceUpdate(ev, index)}
                                    ></input>
                                </div>
                                <div className="time">
                                    <p className="label">Durată</p>
                                    <div>
                                        <input
                                            className="time-input"
                                            maxLength={2}
                                            placeholder={service.time}
                                            onChange={(ev) =>
                                                handleServiceUpdate(ev, index)
                                            }
                                        ></input>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : null}
            </div>
        </>
    )
}

export default Services;